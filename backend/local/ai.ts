/**
 * Borradores de recetas con Gemini.
 *
 * Reglas:
 *  - Apagado por defecto: solo corre con RECETARIO_AI=on y una GEMINI_API_KEY.
 *  - El modelo propone nombre, tipos de comida, tiempo, porciones, pasos e
 *    ingredientes con cantidades. Nunca precios: el costo se calcula aquí con
 *    el catálogo y sus precios reales.
 *  - Todo borrador pasa por `validateDraft`: productos conocidos, cantidades en
 *    rango, pasos y tiempo completos. Lo que no cumple, no entra.
 */
import type { MealType, Product } from '@recetario/domain/types';
import { recipeCost } from '@recetario/domain/planner';

import { loadEnv } from './env';

export interface DraftLine {
  productId: string;
  quantity: number;
}

export interface RecipeDraft {
  slug: string;
  name: string;
  mealTypes: MealType[];
  tags: string[];
  minutes: number;
  porciones: number;
  description: string;
  steps: string[];
  lines: DraftLine[];
  /** Foto elegida a mano; el modelo nunca la inventa. */
  photo?: string;
}

export interface DraftResult {
  draft: RecipeDraft;
  /** Costo calculado con el catálogo, nunca con lo que diga el modelo. */
  cost: number;
  warnings: string[];
}

const MEAL_TYPES: MealType[] = ['desayuno', 'almuerzo', 'cena'];

/** Rango razonable de cantidad por unidad base, para una receta de 4 porciones. */
const LIMITS: Record<string, [number, number]> = {
  g: [10, 2000],
  ml: [5, 2000],
  u: [0.5, 12],
  porcion: [1, 3],
};

export function aiStatus(): { enabled: boolean; model: string; reason?: string } {
  loadEnv();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  if ((process.env.RECETARIO_AI ?? 'off').trim().toLowerCase() !== 'on') {
    return { enabled: false, model, reason: 'La generación con IA está apagada (RECETARIO_AI=off).' };
  }
  if (!process.env.GEMINI_API_KEY?.trim()) {
    return { enabled: false, model, reason: 'Falta GEMINI_API_KEY en tu .env.' };
  }
  return { enabled: true, model };
}

function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const clean = value.trim().replace(/\s+/g, ' ');
  if (!clean || clean.length > max) return null;
  return clean;
}

/**
 * Revisa y normaliza lo que devolvió el modelo.
 * Descarta cualquier campo de precio que venga en la respuesta.
 */
export function validateDraft(
  raw: unknown,
  products: Map<string, Product>,
  existingSlugs: Set<string>,
): DraftResult {
  if (!raw || typeof raw !== 'object') throw new Error('El borrador no vino como objeto JSON.');
  const body = raw as Record<string, unknown>;
  const warnings: string[] = [];

  const name = text(body.name, 60);
  if (!name) throw new Error('El borrador no trae un nombre de receta válido.');

  const slug = slugify(typeof body.slug === 'string' && body.slug.trim() ? body.slug : name);
  if (!slug) throw new Error('No pude armar el identificador de la receta.');
  if (existingSlugs.has(slug)) throw new Error(`Ya existe una receta con el identificador "${slug}".`);

  const mealTypes = Array.isArray(body.mealTypes)
    ? (body.mealTypes.filter((item): item is MealType => MEAL_TYPES.includes(item as MealType)) as MealType[])
    : [];
  if (mealTypes.length === 0) throw new Error('El borrador no dice para qué comida es.');

  const minutes = Math.round(Number(body.minutes));
  if (!Number.isFinite(minutes) || minutes < 5 || minutes > 180) {
    throw new Error('El tiempo de preparación tiene que estar entre 5 y 180 minutos.');
  }

  const porciones = Math.round(Number(body.porciones));
  if (!Number.isFinite(porciones) || porciones < 1 || porciones > 12) {
    throw new Error('Las porciones tienen que estar entre 1 y 12.');
  }

  const description = text(body.description, 160);
  if (!description) throw new Error('Falta la descripción de una línea.');

  const steps = Array.isArray(body.steps)
    ? body.steps.map((step) => text(step, 240)).filter((step): step is string => Boolean(step))
    : [];
  if (steps.length < 2 || steps.length > 12) {
    throw new Error('La receta necesita entre 2 y 12 pasos.');
  }

  const tags = Array.isArray(body.tags)
    ? body.tags.map((tag) => text(tag, 24)).filter((tag): tag is string => Boolean(tag)).slice(0, 6)
    : [];

  const rawLines = Array.isArray(body.lines) ? body.lines : [];
  if (rawLines.length < 2 || rawLines.length > 10) {
    throw new Error('La receta necesita entre 2 y 10 ingredientes.');
  }

  const lines: DraftLine[] = [];
  for (const item of rawLines) {
    if (!item || typeof item !== 'object') continue;
    const line = item as Record<string, unknown>;
    const productId = typeof line.productId === 'string' ? line.productId.trim() : '';
    const product = products.get(productId);
    if (!product) {
      warnings.push(`Se descartó un ingrediente que no está en el catálogo: ${productId || '(sin id)'}`);
      continue;
    }
    const quantity = Math.round(Number(line.quantity) * 10) / 10;
    const [min, max] = LIMITS[product.unit] ?? [1, 2000];
    if (!Number.isFinite(quantity) || quantity < min || quantity > max) {
      warnings.push(`Se descartó ${product.name}: la cantidad ${line.quantity} no es razonable.`);
      continue;
    }
    if (lines.some((existing) => existing.productId === productId)) continue;
    lines.push({ productId, quantity });
  }

  if (lines.length < 2) throw new Error('Después de revisar, quedan menos de dos ingredientes válidos.');

  if ('cost' in body || 'price' in body || 'pricePerUnit' in body) {
    warnings.push('El modelo propuso precios: se ignoraron. El costo se calcula con el catálogo.');
  }

  const draft: RecipeDraft = { slug, name, mealTypes, tags, minutes, porciones, description, steps, lines };
  if (typeof body.photo === 'string' && body.photo.startsWith('/fotos/')) draft.photo = body.photo;

  const cost = recipeCost(
    { ...draft, icon: 'plato' } as never,
    products,
  );
  if (cost <= 0) throw new Error('Con esos ingredientes el costo da 0: revisa las cantidades.');

  return { draft, cost, warnings };
}

interface GeminiResponse {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  error?: { message?: string };
}

/** Pide un borrador a Gemini. No guarda nada: solo devuelve el resultado validado. */
export async function draftRecipe(
  hint: string,
  products: Map<string, Product>,
  existingSlugs: Set<string>,
  options: { mealTypes?: MealType[] } = {},
): Promise<DraftResult> {
  const status = aiStatus();
  if (!status.enabled) throw new Error(status.reason ?? 'La generación con IA no está disponible.');

  const tabla = [...products.values()]
    .map((product) => `- ${product.id} · ${product.name} · se mide en ${product.unit}`)
    .join('\n');

  const prompt = [
    'Eres cocinero colombiano. Escribe UNA receta casera, económica y realista para una persona que vive sola en Tunja, Colombia.',
    `La receta debe ser: ${hint}.`,
    options.mealTypes?.length ? `Sirve para: ${options.mealTypes.join(', ')}.` : '',
    '',
    'Usa SOLO estos ingredientes (id · nombre · unidad). No inventes ids ni agregues ingredientes que no estén en la lista:',
    tabla,
    '',
    'Devuelve JSON con esta forma exacta:',
    '{"name":"...","mealTypes":["desayuno"|"almuerzo"|"cena"],"tags":["..."],"minutes":25,"porciones":4,"description":"una línea","steps":["paso 1","paso 2"],"lines":[{"productId":"arroz","quantity":200}]}',
    '',
    'Reglas: cantidades en la unidad del ingrediente (g, ml, unidades o porciones) para 4 porciones; 4 a 8 ingredientes; 3 a 6 pasos cortos;',
    'NO escribas precios, costos ni totales: el sistema los calcula aparte. Nada de texto fuera del JSON.',
  ]
    .filter(Boolean)
    .join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  let payload: GeminiResponse;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(status.model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY!.trim(),
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.9, responseMimeType: 'application/json' },
        }),
        signal: controller.signal,
      },
    );
    payload = (await response.json()) as GeminiResponse;
    if (!response.ok) {
      throw new Error(payload.error?.message ?? `Gemini respondió ${response.status}.`);
    }
  } finally {
    clearTimeout(timer);
  }

  const textOut = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
  if (!textOut.trim()) throw new Error('Gemini no devolvió texto.');

  let parsed: unknown;
  try {
    parsed = JSON.parse(textOut);
  } catch {
    throw new Error('Gemini no devolvió JSON válido. Intenta otra vez.');
  }

  return validateDraft(parsed, products, existingSlugs);
}
