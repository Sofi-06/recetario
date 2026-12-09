import { PRODUCTS_BY_ID, RECIPES, RECIPES_BY_SLUG } from './catalog';
import { MEAL_TYPES } from './types';
import type { DayPlan, MealType, MenuStyle, PricedDay, PricedWeek, Product, Recipe, WeekPlan } from './types';

/** Costo de una receta: suma de sus líneas, redondeada al peso. */
export function recipeCost(recipe: Recipe, products = PRODUCTS_BY_ID): number {
  return recipe.lines.reduce((total, line) => {
    const product = products.get(line.productId);
    if (!product) throw new Error(`Producto desconocido: ${line.productId}`);
    return total + Math.round(line.quantity * product.pricePerUnit);
  }, 0);
}

/** Costo de un plato por su slug. */
export function mealCost(
  slug: string,
  recipes = RECIPES_BY_SLUG,
  products = PRODUCTS_BY_ID,
): number {
  const recipe = recipes.get(slug);
  if (!recipe) throw new Error(`Receta desconocida: ${slug}`);
  return recipeCost(recipe, products);
}

/** Lunes de la semana de una fecha, en formato YYYY-MM-DD. */
export function mondayOf(date: Date): string {
  const copy = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = copy.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setUTCDate(copy.getUTCDate() + diff);
  return copy.toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekDates(weekStart: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

/** Precios de la semana: lo que ve la persona en pantalla. */
export function priceWeek(
  plan: WeekPlan,
  recipes = RECIPES_BY_SLUG,
  products = PRODUCTS_BY_ID,
): PricedWeek {
  const days: PricedDay[] = plan.days.map((day) => {
    const meals = day.meals.map((meal) => {
      const recipe = recipes.get(meal.slug);
      return {
        ...meal,
        name: recipe?.name ?? meal.slug,
        cost: recipe ? recipeCost(recipe, products) : 0,
      };
    });
    return { date: day.date, meals, total: meals.reduce((sum, m) => sum + m.cost, 0) };
  });

  const total = days.reduce((sum, day) => sum + day.total, 0);
  const mealCount = days.reduce((sum, day) => sum + day.meals.length, 0);
  const slugs = new Set(days.flatMap((day) => day.meals.map((m) => m.slug)));
  const budget = plan.budget;

  return {
    weekStart: plan.weekStart,
    budget,
    days,
    total,
    remaining: budget - total,
    percent: budget > 0 ? Math.round((total / budget) * 100) : 0,
    mealCount,
    recipeCount: slugs.size,
    averagePerMeal: mealCount > 0 ? Math.round(total / mealCount) : 0,
  };
}

/** Cambia el plato de una casilla y devuelve una semana nueva. */
export function swapMeal(plan: WeekPlan, dayIndex: number, mealType: MealType, slug: string): WeekPlan {
  const days = plan.days.map((day, index) =>
    index === dayIndex
      ? {
          ...day,
          meals: day.meals.map((meal) => (meal.mealType === mealType ? { ...meal, slug } : meal)),
        }
      : day,
  );
  return { ...plan, days };
}

/** Recetas candidatas para una casilla, sin repetir lo que ya está ese día. */
export function candidatesFor(mealType: MealType, day: DayPlan, recipes: Recipe[] = RECIPES): Recipe[] {
  const usedToday = new Set(day.meals.map((m) => m.slug));
  return recipes.filter((r) => r.mealTypes.includes(mealType) && !usedToday.has(r.slug));
}

/** PRNG determinista (mulberry32): el mismo seed da el mismo menú. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface GenerateOptions {
  weekStart: string;
  budget: number;
  seed?: number;
  fridge?: string[];
  style?: MenuStyle;
  recipes?: Recipe[];
  products?: Map<string, Product>;
}

/** Ingrediente principal de una receta, para no repetirlo en el mismo día. */
const MAIN_TAGS = [
  'pollo',
  'huevos',
  'atún',
  'lentejas',
  'fríjoles',
  'pasta',
  'arroz',
  'arepa',
  'plátano',
  'mazorca',
  'pan',
  'avena',
  'queso',
  'sopa',
];

function mainTag(recipe: Recipe): string | undefined {
  return recipe.tags.find((tag) => MAIN_TAGS.includes(tag));
}

function orderByStyle(
  candidates: Recipe[],
  style: MenuStyle,
  costOf: Map<string, number>,
  random: () => number,
): Recipe[] {
  if (style === 'economico') {
    return [...candidates].sort((a, b) => (costOf.get(a.slug) ?? 0) - (costOf.get(b.slug) ?? 0));
  }
  if (style === 'rapido') {
    return [...candidates].sort((a, b) => a.minutes - b.minutes);
  }
  return shuffle(candidates, random);
}

/**
 * Arma una semana de 21 comidas que quepa en el presupuesto.
 * Primero busca variedad; después baja el total cambiando los platos más caros
 * por opciones más económicas hasta entrar en el presupuesto.
 */
export function generateWeek(options: GenerateOptions): WeekPlan {
  const { weekStart, budget, seed = 1, fridge = [], style = 'variado' } = options;
  const recipes = options.recipes ?? RECIPES;
  const products = options.products ?? PRODUCTS_BY_ID;
  const random = rng(seed);
  const dates = weekDates(weekStart);
  const costOf = new Map(recipes.map((r) => [r.slug, recipeCost(r, products)]));
  const recipeMap = new Map(recipes.map((r) => [r.slug, r]));

  const days: DayPlan[] = dates.map((date) => ({ date, meals: [] }));

  const tagOf = new Map(recipes.map((recipe) => [recipe.slug, mainTag(recipe)]));

  for (const day of days) {
    const usedToday = new Set<string>();
    const usedThisWeek = new Set(days.flatMap((d) => d.meals.map((m) => m.slug)));
    for (const mealType of MEAL_TYPES) {
      const pool = recipes.filter((r) => r.mealTypes.includes(mealType) && !usedToday.has(r.slug));
      const usedMainToday = new Set(
        day.meals.map((meal) => tagOf.get(meal.slug)).filter((tag): tag is string => Boolean(tag)),
      );
      const fresh = pool.filter((r) => !usedThisWeek.has(r.slug));
      const preferred = fresh.length > 0 ? fresh : pool;
      const varied = preferred.filter((recipe) => {
        const tag = tagOf.get(recipe.slug);
        return !tag || !usedMainToday.has(tag);
      });
      const ordered = orderByStyle(varied.length > 0 ? varied : preferred, style, costOf, random);
      const pick = ordered[0];
      if (!pick) continue;
      usedToday.add(pick.slug);
      usedThisWeek.add(pick.slug);
      day.meals.push({ mealType, slug: pick.slug });
    }
  }

  let plan: WeekPlan = { weekStart, budget, days, fridge, checked: [] };

  // Ajuste al presupuesto: cambia los platos más caros por los más baratos disponibles.
  let guard = 0;
  while (priceWeek(plan, recipeMap, products).total > budget && guard < 200) {
    guard++;
    const priced = priceWeek(plan, recipeMap, products);
    const slots = priced.days.flatMap((day, dayIndex) =>
      day.meals.map((meal) => ({ dayIndex, mealType: meal.mealType, slug: meal.slug, cost: meal.cost })),
    );
    slots.sort((a, b) => b.cost - a.cost);
    const worst = slots[0];
    if (!worst || worst.cost <= 0) break;
    const day = plan.days[worst.dayIndex];
    const cheaper = recipes
      .filter(
        (r) =>
          r.mealTypes.includes(worst.mealType) &&
          !day.meals.some((m) => m.slug === r.slug) &&
          (costOf.get(r.slug) ?? 0) < worst.cost,
      )
      .sort((a, b) => (costOf.get(a.slug) ?? 0) - (costOf.get(b.slug) ?? 0));
    if (cheaper.length === 0) break;
    plan = swapMeal(plan, worst.dayIndex, worst.mealType, cheaper[0].slug);
  }

  return plan;
}
