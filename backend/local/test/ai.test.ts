import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Product, Recipe } from '@recetario/domain/types';

import { validateDraft } from '../ai';
import { candidatesOf, fitToBudget, normalizePlan } from '../ai-plan';

const products = new Map<string, Product>([
  ['arroz', { id: 'arroz', name: 'Arroz', section: 'despensa', unit: 'g', pricePerUnit: 4.1 }],
  ['huevos', { id: 'huevos', name: 'Huevos', section: 'proteinas', unit: 'u', pricePerUnit: 666 }],
  ['tomate', { id: 'tomate', name: 'Tomate', section: 'verduras', unit: 'g', pricePerUnit: 4.8 }],
]);

const recipe = (slug: string, mealTypes: Recipe['mealTypes'], lines: Recipe['lines'], minutes = 20): Recipe => ({
  slug,
  name: slug,
  mealTypes,
  tags: [],
  icon: 'plato',
  minutes,
  steps: ['uno', 'dos'],
  description: 'x',
  photo: '/fotos/x.jpg',
  porciones: 4,
  lines,
});

const recipes = [
  recipe('caro', ['almuerzo'], [{ productId: 'huevos', quantity: 4 }]),
  recipe('barato', ['almuerzo'], [{ productId: 'arroz', quantity: 100 }]),
  recipe('desayuno', ['desayuno'], [{ productId: 'huevos', quantity: 2 }]),
  recipe('cena', ['cena'], [{ productId: 'tomate', quantity: 100 }]),
];

test('un borrador válido calcula el costo con el catálogo y descarta precios del modelo', () => {
  const result = validateDraft(
    {
      name: 'Arroz con huevo',
      mealTypes: ['desayuno'],
      tags: ['rápido'],
      minutes: 15,
      porciones: 4,
      description: 'Un desayuno de todos los días.',
      steps: ['Cocina el arroz.', 'Fríe el huevo.'],
      lines: [
        { productId: 'arroz', quantity: 100 },
        { productId: 'huevos', quantity: 2 },
      ],
      cost: 1,
      price: 999,
    },
    products,
    new Set(),
  );

  assert.equal(result.draft.slug, 'arroz-con-huevo');
  assert.equal(result.cost, Math.round(100 * 4.1) + 2 * 666);
  assert.ok(result.warnings.some((warning) => warning.includes('precios')));
});

test('descarta ingredientes que no están en el catálogo y cantidades absurdas', () => {
  const result = validateDraft(
    {
      name: 'Prueba',
      mealTypes: ['almuerzo'],
      minutes: 20,
      porciones: 4,
      description: 'Prueba',
      steps: ['uno', 'dos'],
      lines: [
        { productId: 'arroz', quantity: 100 },
        { productId: 'huevos', quantity: 2 },
        { productId: 'caviar', quantity: 50 },
        { productId: 'tomate', quantity: 99999 },
      ],
    },
    products,
    new Set(),
  );

  assert.deepEqual(
    result.draft.lines.map((line) => line.productId),
    ['arroz', 'huevos'],
  );
  assert.equal(result.warnings.length, 2);
});

test('rechaza borradores incompletos o con slug repetido', () => {
  assert.throws(
    () =>
      validateDraft(
        { name: 'Sin pasos', mealTypes: ['cena'], minutes: 20, porciones: 4, description: 'x', steps: ['uno'], lines: [] },
        products,
        new Set(),
      ),
    /pasos/,
  );
  assert.throws(
    () =>
      validateDraft(
        {
          name: 'Caró',
          mealTypes: ['almuerzo'],
          minutes: 20,
          porciones: 4,
          description: 'x',
          steps: ['uno', 'dos'],
          lines: [
            { productId: 'arroz', quantity: 100 },
            { productId: 'huevos', quantity: 2 },
          ],
        },
        products,
        new Set(['caro']),
      ),
    /Ya existe/,
  );
});

test('la semana de la IA se completa y no repite plato en el día', () => {
  const candidates = candidatesOf(recipes, products);
  const { days } = normalizePlan(
    {
      days: [
        { date: '2026-12-07', meals: [{ mealType: 'almuerzo', slug: 'caro' }, { mealType: 'cena', slug: 'caro' }] },
      ],
    },
    '2026-12-07',
    125000,
    candidates,
  );

  assert.equal(days.length, 7);
  for (const day of days) {
    assert.equal(day.meals.length, 3);
    assert.equal(new Set(day.meals.map((meal) => meal.slug)).size, 3);
  }
});

test('ajusta la semana al presupuesto cambiando los platos caros', () => {
  const candidates = candidatesOf(recipes, products);
  const plan = {
    weekStart: '2026-12-07',
    budget: 16000,
    fridge: [],
    checked: [],
    days: Array.from({ length: 7 }, (_, index) => ({
      date: `2026-12-${String(7 + index).padStart(2, '0')}`,
      meals: [
        { mealType: 'desayuno' as const, slug: 'desayuno' },
        { mealType: 'almuerzo' as const, slug: 'caro' },
        { mealType: 'cena' as const, slug: 'cena' },
      ],
    })),
  };
  const bySlug = new Map(recipes.map((item) => [item.slug, item]));
  const { plan: ajustado } = fitToBudget(plan, candidates, bySlug, products);
  const total = ajustado.days.reduce(
    (sum, day) =>
      sum + day.meals.reduce((daySum, meal) => daySum + (candidates.find((c) => c.slug === meal.slug)?.cost ?? 0), 0),
    0,
  );
  assert.ok(total <= plan.budget, `total ${total} debería caber en ${plan.budget}`);
  assert.ok(
    ajustado.days.every((day) => day.meals.some((meal) => meal.slug === 'barato')),
    'debería haber cambiado el almuerzo caro por el barato',
  );
});
