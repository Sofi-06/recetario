import { MEAL_TYPES } from './types';
import type { DayPlan, MealType, WeekPlan } from './types';
import { weekDates } from './planner';

/** La semana con la que abre la app: la misma que aprobó en la maqueta. */
const SEED_MEALS: Array<[MealType, string]> = [
  ['desayuno', 'huevos-pericos'],
  ['almuerzo', 'arroz-con-pollo'],
  ['cena', 'ensalada-fresca'],
  ['desayuno', 'avena-con-banano'],
  ['almuerzo', 'lentejas-con-arroz'],
  ['cena', 'sandwich-mixto'],
  ['desayuno', 'calentado'],
  ['almuerzo', 'pasta-bolonesa'],
  ['cena', 'sopa-de-verduras'],
  ['desayuno', 'arepa-con-queso'],
  ['almuerzo', 'sancocho'],
  ['cena', 'ensalada-de-atun'],
  ['desayuno', 'avena-con-banana'],
  ['almuerzo', 'arroz-con-pollo'],
  ['cena', 'tostadas-con-palta'],
  ['desayuno', 'huevo-revuelto-con-arepa'],
  ['almuerzo', 'lentejas-con-arroz'],
  ['cena', 'ensalada-caprese'],
  ['desayuno', 'arepa-con-huevo'],
  ['almuerzo', 'pasta-alfredo'],
  ['cena', 'sopa-de-lentejas'],
];

export const DEFAULT_BUDGET = 125000;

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
