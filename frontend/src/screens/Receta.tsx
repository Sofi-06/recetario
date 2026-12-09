import { useState } from 'react';

import { MEAL_LABEL, PRODUCTS_BY_ID, formatCOP, formatQuantity, recipeCost } from '@recetario/domain';
import type { Recipe } from '@recetario/domain';

import { Icon, Photo } from '../ui';

export function Receta({
  receta,
  onBack,
  onAddToMenu,
}: {
  receta: Recipe;
  onBack: () => void;
  onAddToMenu: () => void;
}) {
  const [marcados, setMarcados] = useState<string[]>([]);
  const cost = recipeCost(receta);

  const toggle = (productId: string) =>
    setMarcados((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]));

  return (
    <div className="page">
      <button className="back-link" onClick={onBack} type="button">
        <Icon name="atras" size={15} />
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
              <Icon name="porciones" size={15} />{receta.porciones} porciones
            </span>
          </div>
          <p className="detail-desc">{receta.description}</p>
        </div>
      </div>

      <div className="detail-cards">
        <section className="panel">
          <h2>Ingredientes</h2>
          <ul className="ingredients">
            {receta.lines.map((line) => {
              const producto = PRODUCTS_BY_ID.get(line.productId);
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
                    {producto?.name ?? line.productId} – {formatQuantity(line.quantity, producto?.unit ?? 'u')}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="panel">
          <h2>Preparación</h2>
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
              <Icon name="mas" size={15} />
              Agregar al menú
            </button>
          </div>
        </section>
      </div>

      <p className="page-sub" style={{ marginTop: 4 }}>
        {receta.tags.join(' · ')} · {receta.mealTypes.map((tipo) => MEAL_LABEL[tipo]).join(', ')}
      </p>
    </div>
  );
}
