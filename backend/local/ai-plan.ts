/**
 * Semana armada con Gemini a partir de un presupuesto.
 *
 * El modelo elige platos del recetario que ya existe (nunca inventa precios ni
 * ingredientes nuevos). El servidor revisa la propuesta, completa lo que falte,
 * calcula el costo con el catálogo y, si se pasa del presupuesto, cambia los
 * platos más caros por otros más económicos hasta que quepa.
 */
import { priceWeek, recipeCost, swapMeal, weekDates } from '@recetario/domain/planner';
import { MEAL_TYPES } from '@recetario/domain/types';
import type { DayPlan, MealType, Product, Recipe, WeekPlan } from '@recetario/domain/types';

import { aiStatus } from './ai';

export interface PlanRequest {
  weekStart: string;
  budget: number;
  preferences?: string;
}

export interface PlanResult {
  plan: WeekPlan;
  notes: string[];
  usedModel: boolean;
}

interface Candidate {
  slug: string;
  name: string;
  cost: number;
  minutes: number;
  mealTypes: MealType[];
  tags: string[];
}

export function candidatesOf(recipes: Recipe[], products: Map<string, Product>): Candidate[] {
  return recipes.map((recipe) => ({
    slug: recipe.slug,
    name: recipe.name,
    cost: recipeCost(recipe, products),
    minutes: recipe.minutes,
    mealTypes: recipe.mealTypes,
    tags: recipe.tags,
  }));
}

/**
 * Toma lo que devolvió el modelo y lo deja en una semana válida:
 * siete días, tres comidas, platos que existen y sin repetir plato en el día.
 */
export function normalizePlan(
  raw: unknown,
  weekStart: string,
  budget: number,
  candidates: Candidate[],
): { days: DayPlan[]; notes: string[] } {
  const notes: string[] = [];
  const bySlug = new Map(candidates.map((candidate) => [candidate.slug, candidate]));
  const fechas = weekDates(weekStart);
  const body = (raw ?? {}) as { days?: unknown };
  const crudo = Array.isArray(body.days) ? body.days : [];

  const cheapest = (mealType: MealType, used: Set<string>) =>
    candidates
      .filter((candidate) => candidate.mealTypes.includes(mealType) && !used.has(candidate.slug))
      .sort((a, b) => a.cost - b.cost)[0];

  const days: DayPlan[] = fechas.map((date, index) => {
    const diaCrudo = crudo[index] as { meals?: unknown } | undefined;
    const comidas = Array.isArray(diaCrudo?.meals) ? diaCrudo.meals : [];
    const used = new Set<string>();
    const meals: DayPlan['meals'] = [];

    for (const mealType of MEAL_TYPES) {
      const elegida = comidas.find(
        (meal) => meal && typeof meal === 'object' && (meal as { mealType?: string }).mealType === mealType,
      ) as { slug?: unknown } | undefined;
      const slug = typeof elegida?.slug === 'string' ? elegida.slug : '';
      const candidato = bySlug.get(slug);

      if (candidato && candidato.mealTypes.includes(mealType) && !used.has(candidato.slug)) {
        used.add(candidato.slug);
        meals.push({ mealType, slug: candidato.slug });
        continue;
      }

      if (slug) notes.push(`Se cambió "${slug}" en ${mealType} del día ${index + 1}: no sirve para esa comida.`);
      const relleno = cheapest(mealType, used);
      if (relleno) {
        used.add(relleno.slug);
        meals.push({ mealType, slug: relleno.slug });
      }
    }

    return { date, meals };
  });

  return { days, notes };
}

/** Cambia los platos más caros por otros más baratos hasta caber en el presupuesto. */
export function fitToBudget(
  plan: WeekPlan,
  candidates: Candidate[],
  recipesBySlug: Map<string, Recipe>,
  productsById: Map<string, Product>,
): { plan: WeekPlan; notes: string[] } {
  const notes: string[] = [];
  let current = plan;
  let guard = 0;

  while (guard < 120) {
    guard++;
    const priced = priceWeek(current, recipesBySlug, productsById);
    if (priced.total <= current.budget) break;

    const slots = priced.days.flatMap((day, dayIndex) =>
      day.meals.map((meal) => ({ dayIndex, mealType: meal.mealType, slug: meal.slug, cost: meal.cost })),
    );
    slots.sort((a, b) => b.cost - a.cost);
    const peor = slots[0];
    if (!peor || peor.cost <= 0) break;

    const delDia = new Set(current.days[peor.dayIndex].meals.map((meal) => meal.slug));
    const masBarato = candidates
      .filter(
        (candidate) =>
          candidate.mealTypes.includes(peor.mealType) &&
          !delDia.has(candidate.slug) &&
          candidate.cost < peor.cost,
      )
      .sort((a, b) => a.cost - b.cost)[0];

    if (!masBarato) break;
    current = swapMeal(current, peor.dayIndex, peor.mealType, masBarato.slug);
    notes.push(`Cambié ${peor.slug} por ${masBarato.slug} para bajar el total.`);
  }

  return { plan: current, notes };
}

function promptFor(request: PlanRequest, candidates: Candidate[]): string {
  const tabla = candidates
    .map(
      (candidate) =>
        `- ${candidate.slug} · ${candidate.name} · ${candidate.mealTypes.join('/')} · ${candidate.minutes} min · $${candidate.cost}`,
    )
    .join('\n');

  const fechas = weekDates(request.weekStart).join(', ');

  return [
    'Eres cocinero colombiano y armas el menú semanal de una estudiante que vive sola en Tunja.',
    `Presupuesto de la semana: ${request.budget} pesos colombianos para las 21 comidas.`,
    request.preferences ? `Le gustaría: ${request.preferences}.` : '',
    '',
    'Elige SOLO entre estos platos (slug · nombre · comidas · minutos · costo). No inventes slugs:',
    tabla,
    '',
    `Devuelve JSON: {"days":[{"date":"${weekDates(request.weekStart)[0]}","meals":[{"mealType":"desayuno","slug":"..."},{"mealType":"almuerzo","slug":"..."},{"mealType":"cena","slug":"..."}]}]}`,
    `Los días son exactamente estos, en orden: ${fechas}.`,
    'Reglas: cada día lleva desayuno, almuerzo y cena; no repitas el mismo plato el mismo día;',
    'usa cada plato para el tipo de comida que le corresponde; varía los ingredientes principales;',
    'que la suma de los costos quede por debajo del presupuesto. No escribas precios nuevos ni texto fuera del JSON.',
  ]
    .filter(Boolean)
    .join('\n');
}

interface GeminiResponse {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  error?: { message?: string };
}

async function askGemini(prompt: string, model: string, apiKey: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 40000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, responseMimeType: 'application/json' },
        }),
        signal: controller.signal,
      },
    );
    const payload = (await response.json()) as GeminiResponse;
    if (!response.ok) throw new Error(payload.error?.message ?? `Gemini respondió ${response.status}.`);
    return payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Pide la semana a Gemini, la valida, la ajusta al presupuesto y devuelve el plan.
 * Si el modelo falla, cae al generador determinista para no dejar a la persona sin menú.
 */
export async function draftWeekPlan(
  request: PlanRequest,
  recipes: Recipe[],
  products: Map<string, Product>,
): Promise<PlanResult> {
  const recipesBySlug = new Map(recipes.map((recipe) => [recipe.slug, recipe]));
  const status = aiStatus();
  const candidates = candidatesOf(recipes, products);
  const notes: string[] = [];

  if (!status.enabled) {
    throw new Error(status.reason ?? 'La generación con IA está apagada.');
  }

  let days: DayPlan[];
  try {
    const texto = await askGemini(promptFor(request, candidates), status.model, process.env.GEMINI_API_KEY!.trim());
    const parsed = JSON.parse(texto) as unknown;
    const normalizado = normalizePlan(parsed, request.weekStart, request.budget, candidates);
    days = normalizado.days;
    notes.push(...normalizado.notes);
  } catch (error) {
    notes.push(
      `La IA no respondió bien (${error instanceof Error ? error.message : 'error'}). Armé el menú con el generador propio.`,
    );
    const { generateWeek } = await import('@recetario/domain/planner');
    const plan = generateWeek({
      weekStart: request.weekStart,
      budget: request.budget,
      seed: Math.floor(Math.random() * 100000) + 1,
      recipes,
      products,
    });
    return { plan, notes, usedModel: false };
  }

  const inicial: WeekPlan = { weekStart: request.weekStart, budget: request.budget, days, fridge: [], checked: [] };
  const ajustado = fitToBudget(inicial, candidates, recipesBySlug, products);
  notes.push(...ajustado.notes);

  const priced = priceWeek(ajustado.plan, recipesBySlug, products);

  if (priced.total > request.budget) {
    notes.push('Aun con los platos más baratos no cupo en el presupuesto; revisa el monto.');
  }

  return { plan: ajustado.plan, notes, usedModel: true };
}
