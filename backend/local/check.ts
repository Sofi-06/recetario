/**
 * Revisa que el catálogo esté completo antes de publicar recetas nuevas.
 *
 * Falla (exit 1) si:
 *  - una receta usa un producto que no existe,
 *  - un producto no tiene precio con fuente y fecha,
 *  - una receta no tiene pasos, tiempo, porciones o foto,
 *  - el total del menú y el de la lista del mercado no coinciden al peso.
 *
 * Uso: npm --workspace recetario-backend run data:check
 */
import { buildMarketList } from '@recetario/domain/market';
import { generateWeek, priceWeek } from '@recetario/domain/planner';
import { recipeCost } from '@recetario/domain/planner';

import { catalog, productsById, recipesBySlug } from './catalog';

const problemas: string[] = [];
const avisos: string[] = [];

const precioPorProducto = new Map(catalog.prices.map((price) => [price.productId, price]));

for (const product of catalog.products) {
  const price = precioPorProducto.get(product.id);
  if (!price) {
    const nota = catalog.noPrice[product.id];
    if (nota) avisos.push(`${product.id}: sin precio verificado (${nota.slice(0, 60)}…)`);
    else problemas.push(`${product.id}: no tiene precio ni nota de por qué falta`);
    continue;
  }
  if (!price.url || !price.date) problemas.push(`${product.id}: el precio no tiene URL o fecha`);
}

for (const recipe of catalog.recipes) {
  if (recipe.steps.length === 0) problemas.push(`${recipe.slug}: sin pasos`);
  if (!recipe.minutes || recipe.minutes <= 0) problemas.push(`${recipe.slug}: sin tiempo`);
  if (!recipe.photo) problemas.push(`${recipe.slug}: sin foto`);
  if (!recipe.porciones || recipe.porciones <= 0) problemas.push(`${recipe.slug}: sin porciones`);
  for (const line of recipe.lines) {
    if (!productsById.has(line.productId)) {
      problemas.push(`${recipe.slug}: usa ${line.productId}, que no está en el catálogo`);
    }
    if (line.quantity <= 0) problemas.push(`${recipe.slug}: cantidad en cero de ${line.productId}`);
  }
  const cost = recipeCost(recipe, productsById);
  if (cost <= 0) problemas.push(`${recipe.slug}: cuesta 0`);
}

const plan = generateWeek({
  weekStart: '2026-12-07',
  budget: 125000,
  seed: 7,
  recipes: [...recipesBySlug.values()],
  products: productsById,
});
const priced = priceWeek(plan, recipesBySlug, productsById);
const list = buildMarketList(plan, recipesBySlug, productsById);
if (priced.total !== list.total) {
  problemas.push(`menú (${priced.total}) y lista (${list.total}) no coinciden`);
}

const porTipo = (tipo: string) => catalog.recipes.filter((recipe) => recipe.mealTypes.includes(tipo as never)).length;
process.stdout.write(
  [
    `productos: ${catalog.products.length} · recetas: ${catalog.recipes.length} · registros de precio: ${catalog.prices.length}`,
    `recetas por tipo: desayuno ${porTipo('desayuno')} · almuerzo ${porTipo('almuerzo')} · cena ${porTipo('cena')}`,
    `semana de prueba: menú ${priced.total} · lista ${list.total} · iguales: ${priced.total === list.total}`,
    ...avisos.map((aviso) => `aviso: ${aviso}`),
    ...problemas.map((problema) => `problema: ${problema}`),
  ].join('\n') + '\n',
);

if (problemas.length > 0) process.exit(1);
