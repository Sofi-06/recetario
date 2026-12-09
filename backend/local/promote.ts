/**
 * Pasa los borradores aprobados de backend/data/drafts/ al catálogo.
 *
 * Un borrador entra solo si vuelve a pasar la validación y tiene foto. Los que
 * quedan a medias se listan para terminarlos a mano. Después de promover se
 * corre la misma revisión que `data:check`.
 */
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Recipe } from '@recetario/domain/types';

import { validateDraft } from './ai';
import { catalog, productsById, recipesBySlug } from './catalog';

const here = dirname(fileURLToPath(import.meta.url));
const draftsDir = resolve(here, '../data/drafts');
const catalogPath = resolve(here, '../data/catalog.json');
const publicDir = resolve(here, '../../frontend/public');

function main(): void {
  if (!existsSync(draftsDir)) {
    process.stdout.write('No hay borradores pendientes.\n');
    return;
  }

  const archivos = readdirSync(draftsDir).filter((name) => name.endsWith('.json'));
  if (archivos.length === 0) {
    process.stdout.write('No hay borradores pendientes.\n');
    return;
  }

  const promovidas: string[] = [];
  const pendientes: string[] = [];
  const descartadas: string[] = [];

  for (const archivo of archivos) {
    const file = resolve(draftsDir, archivo);
    const entry = JSON.parse(readFileSync(file, 'utf8')) as { draft?: Record<string, unknown> };
    const draft = entry.draft ?? {};

    let validado;
    try {
      validado = validateDraft(draft, productsById, new Set(recipesBySlug.keys()));
    } catch (error) {
      descartadas.push(`${archivo}: ${error instanceof Error ? error.message : 'no pasó la validación'}`);
      continue;
    }

    const photo = typeof draft.photo === 'string' ? draft.photo : '';
    const fotoExiste = photo.startsWith('/fotos/') && existsSync(resolve(publicDir, `.${photo}`));
    if (!fotoExiste) {
      pendientes.push(`${validado.draft.slug}: falta foto (edita el borrador y agrega "photo")`);
      continue;
    }

    const recipe: Recipe = {
      slug: validado.draft.slug,
      name: validado.draft.name,
      mealTypes: validado.draft.mealTypes,
      tags: validado.draft.tags,
      icon: 'plato',
      minutes: validado.draft.minutes,
      steps: validado.draft.steps,
      description: validado.draft.description,
      photo,
      porciones: validado.draft.porciones,
      lines: validado.draft.lines,
    };

    catalog.recipes.push(recipe);
    recipesBySlug.set(recipe.slug, recipe);
    promovidas.push(`${recipe.slug} · ${recipe.name} · $${validado.cost}`);
    rmSync(file);
  }

  if (promovidas.length > 0) {
    writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
  }

  process.stdout.write(
    [
      `promovidas: ${promovidas.length}`,
      ...promovidas.map((item) => `  + ${item}`),
      ...(pendientes.length ? [`pendientes: ${pendientes.length}`, ...pendientes.map((item) => `  - ${item}`)] : []),
      ...(descartadas.length ? [`descartadas: ${descartadas.length}`, ...descartadas.map((item) => `  x ${item}`)] : []),
      'Ahora corre: npm --workspace recetario-backend run data:check',
    ].join('\n') + '\n',
  );
}

main();
