import { PRODUCTS, PRODUCTS_BY_ID, RECIPES_BY_SLUG } from './catalog';
import { SECTION_ORDER } from './types';
import type { MarketItem, MarketList, Recipe, WeekPlan } from './types';

/**
 * Lista del mercado de la semana: agrega los ingredientes de las 21 comidas.
 * El total de la lista siempre suma exactamente lo mismo que el menú, porque
 * cada línea se calcula con el mismo precio y la misma cantidad.
 */
export function buildMarketList(
  plan: WeekPlan,
  recipes = RECIPES_BY_SLUG,
  products = PRODUCTS_BY_ID,
): MarketList {
  const totals = new Map<string, { quantity: number; cost: number }>();

  for (const day of plan.days) {
    for (const meal of day.meals) {
      const recipe: Recipe | undefined = recipes.get(meal.slug);
      if (!recipe) continue;
      for (const line of recipe.lines) {
        const product = products.get(line.productId);
        if (!product) continue;
        const current = totals.get(line.productId) ?? { quantity: 0, cost: 0 };
        current.quantity += line.quantity;
        current.cost += Math.round(line.quantity * product.pricePerUnit);
        totals.set(line.productId, current);
      }
    }
  }

  const items: MarketItem[] = [...totals.entries()]
    .map(([productId, value]) => {
      const product = products.get(productId)!;
      return {
        productId,
        name: product.name,
        section: product.section,
        unit: product.unit,
        quantity: Math.round(value.quantity * 10) / 10,
        cost: value.cost,
        checked: plan.checked.includes(productId),
        inFridge: plan.fridge.includes(productId),
      };
    })
    .sort((a, b) => {
      const sectionDiff = SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section);
      return sectionDiff !== 0 ? sectionDiff : a.name.localeCompare(b.name, 'es');
    });

  const total = items.reduce((sum, item) => sum + item.cost, 0);
  const fridgeItems = items.filter((item) => item.inFridge);
  const fridgeTotal = fridgeItems.reduce((sum, item) => sum + item.cost, 0);

  return {
    items,
    total,
    toBuy: total - fridgeTotal,
    fridgeCount: fridgeItems.length,
    fridgeTotal,
    checkedCount: items.filter((item) => item.checked).length,
  };
}

/** Productos de despensa que casi siempre se tienen en casa. */
export const PANTRY_SUGGESTIONS = ['leche', 'queso', 'pan', 'sal', 'panela'];

export function productName(productId: string): string {
  return PRODUCTS.find((p) => p.id === productId)?.name ?? productId;
}
