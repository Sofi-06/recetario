import { useMemo, useState } from 'react';

import { RECIPES, formatCOP, recipeCost } from '@recetario/domain';
import type { MealType } from '@recetario/domain';

import { Icon, Photo } from '../ui';

const FILTROS: Array<{ id: 'todas' | MealType; label: string }> = [
  { id: 'todas', label: 'Todas' },
  { id: 'desayuno', label: 'Desayunos' },
  { id: 'almuerzo', label: 'Almuerzos' },
  { id: 'cena', label: 'Cenas' },
];

export function Recetas({ onOpenRecipe }: { onOpenRecipe: (slug: string) => void }) {
  const [filtro, setFiltro] = useState<'todas' | MealType>('todas');
  const recetas = useMemo(
    () =>
      [...RECIPES]
        .filter((recipe) => filtro === 'todas' || recipe.mealTypes.includes(filtro))
        .sort((a, b) => recipeCost(a) - recipeCost(b)),
    [filtro],
  );

  return (
    <div className="page">
      <div>
        <h1 className="page-title">Recetas</h1>
        <p className="page-sub">{RECIPES.length} recetas con el precio de sus ingredientes</p>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {FILTROS.map((opcion) => (
          <button
            key={opcion.id}
            className={`button ${filtro === opcion.id ? 'primary' : 'ghost'}`}
            onClick={() => setFiltro(opcion.id)}
            type="button"
          >
            {opcion.label}
          </button>
        ))}
      </div>

      <section className="recipe-grid">
        {recetas.map((recipe) => (
          <button key={recipe.slug} className="recipe-card" onClick={() => onOpenRecipe(recipe.slug)} type="button">
            <Photo src={recipe.photo} alt={recipe.name} />
            <span className="recipe-card-body">
              <span className="recipe-card-name">{recipe.name}</span>
              <span className="recipe-card-meta">
                <span className="price-pill">{formatCOP(recipeCost(recipe))}</span>
                <span>
                  <Icon name="reloj" size={12} /> {recipe.minutes} min
                </span>
              </span>
            </span>
          </button>
        ))}
      </section>
    </div>
  );
}
