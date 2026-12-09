import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  DEFAULT_BUDGET,
  MEAL_TYPES,
  PRODUCTS,
  RECIPES,
  RECIPES_BY_SLUG,
  buildMarketList,
  formatCOP,
  formatQuantity,
  generateWeek,
  mondayOf,
  priceWeek,
  recipeCost,
  seedPlan,
  swapMeal,
  weekDates,
} from '../src/index';

const WEEK_START = '2026-12-07';

test('toda receta tiene productos conocidos y costo positivo', () => {
  const ids = new Set(PRODUCTS.map((p) => p.id));
  for (const recipe of RECIPES) {
    assert.ok(recipe.mealTypes.length > 0, `${recipe.slug} sin tipo de comida`);
    for (const line of recipe.lines) {
      assert.ok(ids.has(line.productId), `${recipe.slug} usa ${line.productId}, que no esta en el mercado`);
      assert.ok(line.quantity > 0, `${recipe.slug} tiene una linea en cero`);
    }
    assert.ok(recipeCost(recipe) > 0, `${recipe.slug} cuesta 0`);
  }
});

test('la semana de ejemplo tiene 21 comidas, 3 por dia', () => {
  const plan = seedPlan(WEEK_START);
  assert.equal(plan.days.length, 7);
  for (const day of plan.days) {
    assert.equal(day.meals.length, 3);
    assert.deepEqual(day.meals.map((m) => m.mealType), MEAL_TYPES);
  }
  assert.equal(priceWeek(plan).mealCount, 21);
});

test('el total del menu es la suma de los platos', () => {
  const plan = seedPlan(WEEK_START);
  const priced = priceWeek(plan);
  const sum = priced.days.flatMap((d) => d.meals).reduce((total, meal) => total + meal.cost, 0);
  assert.equal(priced.total, sum);
  assert.equal(priced.remaining, DEFAULT_BUDGET - priced.total);
  assert.ok(priced.total < DEFAULT_BUDGET, 'la semana de ejemplo deberia caber en el presupuesto');
});

test('la lista del mercado suma exactamente lo mismo que el menu', () => {
  const plan = seedPlan(WEEK_START);
  const priced = priceWeek(plan);
  const list = buildMarketList(plan);
  assert.equal(list.total, priced.total, 'menu y lista deben cuadrar al peso');
  assert.ok(list.items.length > 10);
});

test('la nevera descuenta lo que ya tiene y no cambia el total del menu', () => {
  const plan = seedPlan(WEEK_START);
  const withFridge = buildMarketList(plan);
  const without = buildMarketList({ ...plan, fridge: [] });
  assert.equal(withFridge.total, without.total);
  assert.equal(without.toBuy, without.total);
  assert.ok(withFridge.toBuy < withFridge.total);
  assert.equal(withFridge.fridgeCount, plan.fridge.length);
  assert.equal(withFridge.total - withFridge.toBuy, withFridge.fridgeTotal);
});

test('cambiar un plato recalcula el total y la lista', () => {
  const plan = seedPlan(WEEK_START);
  const before = priceWeek(plan);
  const swapped = swapMeal(plan, 0, 'almuerzo', 'sopa-de-lentejas');
  const after = priceWeek(swapped);
  const listAfter = buildMarketList(swapped);
  assert.notEqual(after.total, before.total);
  assert.equal(listAfter.total, after.total);
  assert.equal(after.mealCount, before.mealCount);
  assert.equal(swapped.days[0].meals[1].slug, 'sopa-de-lentejas');
});

test('generar menu respeta el presupuesto y no repite plato en el dia', () => {
  const plan = generateWeek({ weekStart: WEEK_START, budget: 90000, seed: 7 });
  const priced = priceWeek(plan);
  assert.equal(priced.mealCount, 21);
  assert.ok(priced.total <= 90000, `genero ${priced.total} con presupuesto 90000`);
  for (const day of plan.days) {
    assert.equal(day.meals.length, 3);
    assert.equal(new Set(day.meals.map((m) => m.slug)).size, 3);
  }
  assert.equal(buildMarketList(plan).total, priced.total);
});

test('generar menu es determinista con el mismo seed', () => {
  const a = generateWeek({ weekStart: WEEK_START, budget: 120000, seed: 42 });
  const b = generateWeek({ weekStart: WEEK_START, budget: 120000, seed: 42 });
  assert.deepEqual(
    a.days.map((d) => d.meals.map((m) => m.slug)),
    b.days.map((d) => d.meals.map((m) => m.slug)),
  );
});

test('fechas: lunes de la semana y los 7 dias', () => {
  assert.equal(mondayOf(new Date(2026, 11, 9)), '2026-12-07');
  assert.equal(mondayOf(new Date(2026, 11, 13)), '2026-12-07');
  assert.equal(mondayOf(new Date(2026, 11, 14)), '2026-12-14');
  assert.deepEqual(weekDates('2026-12-07'), [
    '2026-12-07',
    '2026-12-08',
    '2026-12-09',
    '2026-12-10',
    '2026-12-11',
    '2026-12-12',
    '2026-12-13',
  ]);
});

test('formatos en pesos colombianos', () => {
  assert.equal(formatCOP(109600), '$109.600');
  assert.equal(formatQuantity(2000, 'g'), '2 kg');
  assert.equal(formatQuantity(500, 'g'), '500 g');
  assert.equal(formatQuantity(1, 'porcion'), '—');
  assert.equal(RECIPES_BY_SLUG.get('avena-con-banano')?.name, 'Avena con banano');
});

test('los tres estilos arman 21 comidas que caben en el presupuesto', () => {
  for (const style of ['economico', 'variado', 'rapido'] as const) {
    const plan = generateWeek({ weekStart: WEEK_START, budget: 110000, seed: 11, style });
    const priced = priceWeek(plan);
    assert.equal(priced.mealCount, 21, `estilo ${style}`);
    assert.ok(priced.total <= 110000, `estilo ${style} genero ${priced.total}`);
  }
});

test('el estilo rapido usa recetas mas cortas que el variado con el mismo seed', () => {
  const promedio = (style: 'variado' | 'rapido') => {
    const plan = generateWeek({ weekStart: WEEK_START, budget: 200000, seed: 5, style });
    const slugs = plan.days.flatMap((day) => day.meals.map((meal) => meal.slug));
    const total = slugs.reduce((sum, slug) => sum + (RECIPES_BY_SLUG.get(slug)?.minutes ?? 0), 0);
    return total / slugs.length;
  };
  assert.ok(promedio('rapido') < promedio('variado'));
});

test('cada receta trae pasos y minutos', () => {
  for (const recipe of RECIPES) {
    assert.ok(recipe.minutes > 0, `${recipe.slug} sin minutos`);
    assert.ok(recipe.steps.length >= 2, `${recipe.slug} sin pasos`);
  }
});
