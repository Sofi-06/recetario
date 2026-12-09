import { MEAL_TYPES } from './types';
import type { DayPlan, MealType, WeekPlan } from './types';
import { weekDates } from './planner';

/** La semana con la que abre la app: la misma que aprobó en la maqueta. */
const SEED_MEALS: Array<[MealType, string]> = [
  ['desayuno', 'huevos-pericos'],
  ['almuerzo', 'arroz-con-pollo'],
  ['cena', 'tostadas-con-queso'],
  ['desayuno', 'arepa-con-queso'],
  ['almuerzo', 'lentejas-con-arroz'],
  ['cena', 'tortilla-de-papa'],
  ['desayuno', 'avena-con-banano'],
  ['almuerzo', 'pollo-guisado'],
  ['cena', 'ensalada-de-atun'],
  ['desayuno', 'tostadas-con-queso'],
  ['almuerzo', 'sopa-de-verduras'],
  ['cena', 'platano-con-queso'],
  ['desayuno', 'huevo-revuelto-con-arepa'],
  ['almuerzo', 'pasta-con-tomate'],
  ['cena', 'sandwich-de-pollo'],
  ['desayuno', 'arepa-con-huevo'],
  ['almuerzo', 'arroz-con-huevo'],
  ['cena', 'mazorca-con-queso'],
  ['desayuno', 'avena-con-banano'],
  ['almuerzo', 'frijoles-con-arroz'],
  ['cena', 'sopa-de-pasta'],
];

export const DEFAULT_BUDGET = 140000;

export const DEFAULT_FRIDGE = ['arroz', 'aceite', 'huevos', 'leche'];

/** Semana de ejemplo para el lunes que se pida. */
export function seedPlan(weekStart: string, budget = DEFAULT_BUDGET, fridge = DEFAULT_FRIDGE): WeekPlan {
  const dates = weekDates(weekStart);
  const days: DayPlan[] = dates.map((date, dayIndex) => ({
    date,
    meals: SEED_MEALS.slice(
      dayIndex * MEAL_TYPES.length,
      dayIndex * MEAL_TYPES.length + MEAL_TYPES.length,
    ).map(([mealType, slug]) => ({ mealType, slug })),
  }));
  return { weekStart, budget, days, fridge, checked: [] };
}
