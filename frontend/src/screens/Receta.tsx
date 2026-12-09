import { useState } from 'react';

import { formatCOP, formatQuantity } from '@recetario/domain/ui';
import type { RecipeView } from '@recetario/domain/api';

import { useStore } from '../store';
import { Icon, Photo } from '../ui';

export function Receta({
  receta,
  onBack,
  onAddToMenu,
}: {
  receta: RecipeView;
  onBack: () => void;
  onAddToMenu: () => void;
}) {
  const { productsById } = useStore();
  const [marcados, setMarcados] = useState<string[]>([]);
  const cost = receta.cost;

  const toggle = (productId: string) =>
    setMarcados((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );

  return (
    <div className="page page-receta">
      <button className="back-link" onClick={onBack} type="button">
        <Icon name="atras" size={21} />
        Volver
      </button>

      <div className="detail-top">
        <Photo src={receta.photo} alt={receta.name} />
        <div className="detail-info">
          <h1>{receta.name}</h1>
          <span className="price-pill">{formatCOP(cost)}</span>
          <div className="detail-meta">
            <span>
              <Icon name="reloj" size={15} />
              {receta.minutes} min
            </span>
            <span>
              <Icon name="porciones" size={15} />
              {receta.porciones} porciones
            </span>
          </div>
          <p className="detail-desc">{receta.description}</p>
        </div>
      </div>

      <div className="detail-cards">
        <section className="panel recipe-ingredients" aria-labelledby="ingredients-title">
          <h2 id="ingredients-title">Ingredientes</h2>
          <ul className="ingredients">
            {receta.lines.map((line) => {
              const producto = productsById.get(line.productId);
              const marcado = marcados.includes(line.productId);
              return (
                <li key={line.productId}>
                  <button
                    className={`checkbox${marcado ? ' on' : ''}`}
                    onClick={() => toggle(line.productId)}
                    type="button"
                    aria-pressed={marcado}
                    aria-label={`Marcar ${producto?.name ?? line.productId}`}
                  >
                    {marcado && <Icon name="check" size={11} />}
                  </button>
                  <span>
                    {producto?.name ?? line.productId}{' '}
                    {producto?.unit === 'porcion'
                      ? 'al gusto'
                      : `– ${formatQuantity(line.quantity, producto?.unit ?? 'u')}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="panel recipe-preparation" aria-labelledby="preparation-title">
          <h2 id="preparation-title">Preparación</h2>
          <ol className="steps">
            {receta.steps.map((paso, index) => (
              <li key={paso}>
                <span className="step-number">{index + 1}</span>
                <span>{paso}</span>
              </li>
            ))}
          </ol>
          <div className="detail-foot">
            <button className="button primary" onClick={onAddToMenu} type="button">
              <Icon name="mas" size={24} />
              Agregar al menú
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
