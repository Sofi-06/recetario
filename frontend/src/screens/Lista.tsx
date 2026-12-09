import { useMemo, useState } from 'react';

import { SECTION_LABEL, buildMarketList, formatCOP, formatQuantity, priceWeek } from '@recetario/domain';
import type { Section } from '@recetario/domain';

import { useStore } from '../store';
import { Icon } from '../ui';
import type { IconName } from '../ui';

const ICONO: Record<Section, IconName> = {
  verduras: 'hoja',
  despensa: 'caja',
  proteinas: 'proteina',
  lacteos: 'lacteo',
};

const ORDEN: Section[] = ['verduras', 'proteinas', 'despensa', 'lacteos'];

export function Lista({ onShare, onMarkAll }: { onShare: () => void; onMarkAll: () => void }) {
  const { plan, toggleChecked } = useStore();
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const week = useMemo(() => priceWeek(plan), [plan]);
  const [abiertas, setAbiertas] = useState<Section[]>(['verduras', 'proteinas']);

  const secciones = ORDEN.map((section) => ({
    section,
    items: list.items.filter((item) => item.section === section),
  })).filter((grupo) => grupo.items.length > 0);

  const toggle = (section: Section) =>
    setAbiertas((prev) => (prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]));

  return (
    <div className="page page-market">
      <div className="market-layout">
        <section className="market-content" aria-labelledby="market-title">
          <div className="market-head">
            <Icon name="carrito" size={42} />
            <h1 className="page-title" id="market-title">
              Tu mercado de esta semana
            </h1>
          </div>

          <div className="market-total-row">
            <span className="market-total">{formatCOP(list.total)}</span>
            <span className={`pill ${week.remaining < 0 ? 'over' : 'ok'}`}>
              {week.remaining < 0 ? `Te pasaste por ${formatCOP(-week.remaining)}` : 'Dentro del presupuesto'}
            </span>
          </div>

          <div>
            <div
              className="bar"
              role="progressbar"
              aria-label="Presupuesto utilizado"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.max(0, Math.min(100, week.percent))}
            >
              <span style={{ width: `${Math.min(100, week.percent)}%` }} />
            </div>
            <div className="market-meta">
              <span>Presupuesto: {formatCOP(week.budget)}</span>
              <span>Restan {formatCOP(Math.max(0, week.remaining))}</span>
            </div>
          </div>

          <div className="accordion">
            {secciones.map((grupo) => {
              const abierta = abiertas.includes(grupo.section);
              const total = grupo.items.reduce((sum, item) => sum + item.cost, 0);
              return (
                <section key={grupo.section} className="acc">
                  <button
                    className="acc-head"
                    onClick={() => toggle(grupo.section)}
                    type="button"
                    aria-expanded={abierta}
                    aria-controls={`market-section-${grupo.section}`}
                  >
                    <Icon name={ICONO[grupo.section] ?? 'caja'} size={17} />
                    <span className="acc-title">
                      {grupo.section === 'proteinas' ? 'Carnes y proteínas' : SECTION_LABEL[grupo.section]}
                    </span>
                    <span className="acc-total">{formatCOP(total)}</span>
                    <Icon name="abajo" size={15} className={`chev${abierta ? ' open' : ''}`} />
                  </button>
                  <div className="acc-items" id={`market-section-${grupo.section}`} hidden={!abierta}>
                    {grupo.items.map((item) => (
                      <button
                        key={item.productId}
                        className={`item-row${item.checked ? ' on' : ''}`}
                        onClick={() => toggleChecked(item.productId)}
                        type="button"
                        aria-pressed={item.checked}
                      >
                        <span className={`checkbox${item.checked ? ' on' : ''}`}>
                          {item.checked && <Icon name="check" size={11} />}
                        </span>
                        <span className="item-description">
                          <span className="item-name">{item.name}</span>
                          <span className="item-qty"> · {formatQuantity(item.quantity, item.unit)}</span>
                          {item.inFridge && <span className="chip-home">en casa</span>}
                        </span>
                        <span className="item-price">{formatCOP(item.cost)}</span>
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <details className="market-pantry-summary">
            <summary>
              <Icon name="caja" size={19} />
              <span>{list.fridgeCount} productos en tu despensa</span>
              <strong>−{formatCOP(list.fridgeTotal)}</strong>
            </summary>
            <div>
              <span>A comprar esta semana</span>
              <strong>{formatCOP(list.toBuy)}</strong>
            </div>
          </details>
        </section>

        <aside className="market-aside">
          <div className="market-art">
            <img src="/arte/market-bag.webp" alt="Bolsa de papel con verduras frescas y pan" />
          </div>
          <div className="market-actions">
            <p className="page-sub">
              {list.items.filter((item) => !item.inFridge && item.checked).length} de{' '}
              {list.items.filter((item) => !item.inFridge).length} por comprar marcados.
            </p>
            <div className="market-foot">
              <button className="button ghost" onClick={onShare} type="button">
                <Icon name="compartir" size={15} />
                Compartir
              </button>
              <button className="button primary" onClick={onMarkAll} type="button">
                {list.items.filter((item) => !item.inFridge).every((item) => item.checked)
                  ? 'Reiniciar'
                  : 'Marcar todo'}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
