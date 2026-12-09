/**
 * Catálogo servido por la API.
 *
 * La fuente es `backend/data/catalog.json` (productos, recetas, precios con
 * tienda, fecha y URL). El paquete de dominio aporta solo la matemática.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { ProductView, RecipeView } from '@recetario/domain/api';
import { recipeCost } from '@recetario/domain/planner';
import type { Product, Recipe } from '@recetario/domain/types';

const here = dirname(fileURLToPath(import.meta.url));

export interface PriceRecord {
  productId: string;
  store: string;
  storeProduct: string;
  packSize: string;
  packPrice: number;
  pricePerUnit: number;
  unit: string;
  date: string;
  url: string;
  note?: string;
}

export interface CatalogFile {
  version: number;
  priceDate: string;
  note: string;
  products: Product[];
  recipes: Recipe[];
  prices: PriceRecord[];
  noPrice: Record<string, string>;
}

export const catalog: CatalogFile = JSON.parse(
  readFileSync(resolve(here, '../data/catalog.json'), 'utf8'),
) as CatalogFile;

export const products: Product[] = catalog.products;
export const recipes: Recipe[] = catalog.recipes;
export const productsById = new Map(products.map((product) => [product.id, product]));
export const recipesBySlug = new Map(recipes.map((recipe) => [recipe.slug, recipe]));

/** Fotos de ingredientes que ya vienen con el front. */
const PRODUCT_PHOTOS: Record<string, string> = {
  arroz: '/fotos/ing-arroz.jpg',
  huevos: '/fotos/ing-huevos.jpg',
  cebolla: '/fotos/ing-cebolla.jpg',
  lentejas: '/fotos/ing-lentejas.jpg',
  tomate: '/fotos/ing-tomate.jpg',
  aceite: '/fotos/ing-aceite.jpg',
  leche: '/fotos/ing-leche.jpg',
};

export const productViews: ProductView[] = products.map((product) => ({
  ...product,
  photo: PRODUCT_PHOTOS[product.id],
}));

export const recipeViews: RecipeView[] = recipes.map((recipe) => ({
  ...recipe,
  cost: recipeCost(recipe, productsById),
}));

export function costOf(recipe: Recipe): number {
  return recipeCost(recipe, productsById);
}

/** Básicos que la app propone agregar a la despensa cuando faltan. */
export const PANTRY_SUGGESTIONS = ['leche', 'queso', 'pan', 'sal', 'panela'];
