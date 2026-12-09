/**
 * Pide un borrador de receta a Gemini y lo deja en backend/data/drafts/.
 *
 * Uso:
 *   npm --workspace recetario-backend run recipe:draft -- "changua bogotana" --tipo=desayuno
 *
 * Nada entra al recetario solo: primero se revisa el borrador, se le pone foto y
 * después `recipe:promote` lo pasa al catálogo si cumple todas las reglas.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { aiStatus, draftRecipe } from './ai';
import { productsById, recipesBySlug } from './catalog';

const here = dirname(fileURLToPath(import.meta.url));
const draftsDir = resolve(here, '../data/drafts');

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const hint = args.filter((arg) => !arg.startsWith('--')).join(' ').trim();
  const tipo = args.find((arg) => arg.startsWith('--tipo='))?.split('=')[1];

  if (!hint) {
    process.stdout.write(
      'Uso: npm --workspace recetario-backend run recipe:draft -- "nombre o idea del plato" [--tipo=desayuno|almuerzo|cena]\n',
    );
    process.exitCode = 1;
    return;
  }

  const status = aiStatus();
  if (!status.enabled) {
    process.stdout.write(
      [
        status.reason,
        'Para usarla: copia .env.example como .env, pon tu GEMINI_API_KEY y RECETARIO_AI=on.',
      ].join('\n') + '\n',
    );
    process.exitCode = 1;
    return;
  }

  const result = await draftRecipe(hint, productsById, new Set(recipesBySlug.keys()), {
    mealTypes: tipo ? [tipo as 'desayuno' | 'almuerzo' | 'cena'] : undefined,
  });

  mkdirSync(draftsDir, { recursive: true });
  const file = resolve(draftsDir, `${result.draft.slug}.json`);
  writeFileSync(
    file,
    `${JSON.stringify(
      {
        draft: result.draft,
        cost: result.cost,
        warnings: result.warnings,
        meta: { hint, model: status.model, createdAt: new Date().toISOString() },
      },
      null,
      2,
    )}\n`,
    'utf8',
  );

  process.stdout.write(
    [
      `Borrador escrito en ${file}`,
      `Plato: ${result.draft.name} · ${result.draft.minutes} min · ${result.draft.porciones} porciones`,
      `Costo calculado con el catálogo: $${result.cost}`,
      `Ingredientes: ${result.draft.lines.map((line) => `${line.productId} ${line.quantity}`).join(', ')}`,
      ...result.warnings.map((warning) => `aviso: ${warning}`),
      'Falta: revisar los pasos y ponerle foto (campo "photo", por ejemplo /fotos/arroz-con-pollo.jpg).',
      'Después: npm --workspace recetario-backend run recipe:promote',
    ].join('\n') + '\n',
  );
}

await main();
