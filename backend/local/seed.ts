/**
 * Exporta el catalogo y los precios que hoy viven en `@recetario/domain` a
 * JSON versionado en `backend/data/`.
 *
 * A partir de aqui, `backend/data/catalog.json` es la fuente que sirve la API
 * local (y mas adelante la siembra de Amplify Data). El paquete de dominio se
 * queda solo con la matematica: costos, semana y lista del mercado.
 *
 * Uso: npm --workspace recetario-backend run data:seed
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { NO_PRICE_FOUND, PRICE_DATE, PRICE_RECORDS, PRODUCTS, RECIPES } from '@recetario/domain';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../data');
mkdirSync(outDir, { recursive: true });

const catalog = {
  version: 1,
  priceDate: PRICE_DATE,
  note:
    'Productos, recetas y precios de Recetario. Cada precio guarda tienda, empaque, fecha y URL de origen. Regla: el precio por unidad base mas barato entre las tiendas con precio publico verificable.',
  products: PRODUCTS,
  recipes: RECIPES,
  prices: PRICE_RECORDS,
  noPrice: NO_PRICE_FOUND,
};

const target = resolve(outDir, 'catalog.json');
writeFileSync(target, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');

const lineas = [
  `catalog.json escrito en ${target}`,
  `productos: ${PRODUCTS.length}`,
  `recetas: ${RECIPES.length}`,
  `registros de precio: ${PRICE_RECORDS.length}`,
];
process.stdout.write(`${lineas.join('\n')}\n`);
