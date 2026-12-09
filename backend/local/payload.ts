/**
 * Arma lo que la API le entrega al front: la semana ya costeada, la lista del
 * mercado, el texto para compartir y las recetas con su precio.
 *
 * Ninguna pantalla del front vuelve a calcular precios: todo sale de aquí.
 */
import type {
  BootstrapPayload,
  PantryItemView,
  RecipeView,
  WeekPayload,
} from '@recetario/domain/api';
import { buildMarketList } from '@recetario/domain/market';
import { addDays, mondayOf, priceWeek } from '@recetario/domain/planner';
import { seedPlan } from '@recetario/domain/seed';
import { MEAL_TYPES, SECTION_LABEL, SECTION_ORDER } from '@recetario/domain/types';
import type { MealType, MenuStyle, WeekPlan } from '@recetario/domain/types';
import { formatCOP, formatQuantity } from '@recetario/domain/ui';

import { PANTRY_SUGGESTIONS, catalog, productViews, productsById, recipeViews, recipes, recipesBySlug } from './catalog';
import { load, save } from './db';
import type { PantryRecord, StoredUser, WeekRecord } from './db';

export const DEFAULT_BUDGET = 125000;

export function todayWeekStart(): string {
  return mondayOf(new Date());
}

function newWeek(weekStart: string, budget: number, style: MenuStyle, fridge: string[]): WeekRecord {
  return {
    weekStart,
    plan: seedPlan(weekStart, budget, fridge),
    style,
    updatedAt: new Date().toISOString(),
    history: [],
  };
}

export function pantryOf(userId: string): PantryRecord[] {
  const db = load();
  if (!db.pantry[userId]) {
    const base: Record<string, number> = { arroz: 1000, aceite: 900, huevos: 12, leche: 1000 };
    db.pantry[userId] = Object.entries(base).map(([productId, quantity]) => ({
      productId,
      quantity,
      unit: productsById.get(productId)?.unit ?? 'u',
      addedAt: new Date().toISOString(),
    }));
    save();
  }
  return db.pantry[userId];
}

function fridgeIds(userId: string): string[] {
  return pantryOf(userId).map((item) => item.productId);
}

/** Semana guardada, o una nueva sembrada con la receta de ejemplo. */
export function weekRecord(userId: string, weekStart: string): WeekRecord {
  const db = load();
  const mine = (db.weeks[userId] ??= {});
  const existing = mine[weekStart];
  if (existing) return existing;
  const previous = Object.values(mine).sort((a, b) => b.weekStart.localeCompare(a.weekStart))[0];
  const budget = previous?.plan.budget ?? DEFAULT_BUDGET;
  const style = previous?.style ?? 'variado';
  const record = newWeek(weekStart, budget, style, fridgeIds(userId));
  mine[weekStart] = record;
  save();
  return record;
}

export function saveWeek(userId: string, record: WeekRecord): void {
  const db = load();
  (db.weeks[userId] ??= {})[record.weekStart] = record;
  save();
}

/** Guarda un cambio dejando el anterior en el historial (para deshacer). */
export function commitWeek(userId: string, record: WeekRecord, plan: WeekPlan): WeekRecord {
  const next: WeekRecord = {
    ...record,
    plan,
    updatedAt: new Date().toISOString(),
    history: [...record.history.slice(-9), record.plan],
  };
  saveWeek(userId, next);
  return next;
}

export function shareTextFor(plan: WeekPlan): string {
  const priced = priceWeek(plan, recipesBySlug, productsById);
  const list = buildMarketList(plan, recipesBySlug, productsById);
  const lineas = SECTION_ORDER.flatMap((section) => {
    const items = list.items.filter((item) => item.section === section);
    if (items.length === 0) return [];
    return [
      SECTION_LABEL[section].toUpperCase(),
      ...items.map(
        (item) => `- ${item.name} · ${formatQuantity(item.quantity, item.unit)} · ${formatCOP(item.cost)}`,
      ),
      '',
    ];
  });
  return [
    'Lista del mercado · MenU',
    `Semana del ${plan.weekStart} · ${priced.mealCount} comidas`,
    '',
    ...lineas,
    `Total del mercado: ${formatCOP(list.total)}`,
    ...(list.fridgeCount > 0
      ? [
          `Ya tienes en casa: −${formatCOP(list.fridgeTotal)} (${list.fridgeCount} productos)`,
          `A comprar: ${formatCOP(list.toBuy)}`,
        ]
      : []),
    `Presupuesto: ${formatCOP(priced.budget)} · restan ${formatCOP(Math.max(0, priced.remaining))}`,
  ].join('\n');
}

function candidates(): Record<MealType, RecipeView[]> {
  const base = recipeViews.map((recipe) => ({ ...recipe }));
  return MEAL_TYPES.reduce(
    (acc, mealType) => {
      acc[mealType] = base
        .filter((recipe) => recipe.mealTypes.includes(mealType))
        .sort((a, b) => a.cost - b.cost);
      return acc;
    },
    {} as Record<MealType, RecipeView[]>,
  );
}

const CANDIDATES = candidates();

export function weekPayload(userId: string, weekStart = todayWeekStart()): WeekPayload {
  const record = weekRecord(userId, weekStart);
  const fridge = fridgeIds(userId);
  const plan: WeekPlan = { ...record.plan, fridge };
  const priced = priceWeek(plan, recipesBySlug, productsById);
  const market = buildMarketList(plan, recipesBySlug, productsById);

  return {
    weekStart: plan.weekStart,
    budget: plan.budget,
    style: record.style,
    isCurrentWeek: plan.weekStart === todayWeekStart(),
    plan,
    priced,
    market,
    shareText: shareTextFor(plan),
    candidates: CANDIDATES,
  };
}

export function pantryViews(userId: string): PantryItemView[] {
  return pantryOf(userId)
    .map((item) => {
      const product = productsById.get(item.productId);
      const view = productViews.find((candidate) => candidate.id === item.productId);
      if (!product) return null;
      return {
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        unit: product.unit,
        photo: view?.photo,
      };
    })
    .filter((item): item is PantryItemView => item !== null);
}

export function bootstrap(user: StoredUser, weekStart?: string): BootstrapPayload {
  const week = weekPayload(user.id, weekStart ?? todayWeekStart());
  const inPantry = new Set(week.plan.fridge);
  return {
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
    catalog: {
      priceDate: catalog.priceDate,
      products: productViews,
      recipes: recipeViews,
    },
    week,
    pantry: pantryViews(user.id),
    pantrySuggestions: PANTRY_SUGGESTIONS.filter((id) => !inPantry.has(id)).slice(0, 3),
  };
}

export function nextWeekStart(weekStart: string, offset: number): string {
  return addDays(weekStart, offset * 7);
}

export function allRecipes(): RecipeView[] {
  return recipeViews;
}

export function recipeBySlug(slug: string): RecipeView | undefined {
  const recipe = recipes.find((item) => item.slug === slug);
  if (!recipe) return undefined;
  return recipeViews.find((item) => item.slug === slug);
}
