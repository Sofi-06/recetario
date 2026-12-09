import { useMemo, useState } from 'react';

import { SECTION_LABEL, SECTION_ORDER, buildMarketList, formatCOP, formatQuantity, priceWeek } from '@recetario/domain';
import type { Section } from '@recetario/domain';

import { useStore } from '../store';
import { Icon, Photo } from '../ui';
import type { IconName } from '../ui';

const ICONO: Record<Section, IconName> = {
  verduras: 'hoja',
  despensa: 'caja',
  proteinas: 'proteina',
  lacteos: 'lacteo',
};

export function Lista({ onShare, onMarkAll }: { onShare: () => void; onMarkAll: () => void }) {
  const { plan, toggleChecked } = useStore();
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const week = useMemo(() => priceWeek(plan), [plan]);
  const [abiertas, setAbiertas] = useState<Section[]>(['verduras']);

  const secciones = SECTION_ORDER.map((section) => ({
    section,
    items: list.items.filter((item) => item.section === section),
  })).filter((grupo) => grupo.items.length > 0);

  const toggle = (section: Section) =>
    setAbiertas((prev) => (prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]));

  return (
    <div className="page">
      <div className="market-head">
        <Icon name="carrito" size={22} />
        <h1 className="page-title">Tu mercado de esta semana</h1>
      </div>

      <div className="market-total-row">
        <span className="market-total">{formatCOP(list.total)}</span>
        <span className={`pill ${week.remaining < 0 ? 'over' : 'ok'}`}>
          {week.remaining < 0 ? `Te pasaste por ${formatCOP(-week.remaining)}` : 'Dentro del presupuesto'}
        </span>
      </div>

      <div>
        <div className="bar">
          <span style={{ width: `${Math.min(100, week.percent)}%` }} />
        </div>
        <div className="market-meta">
          <span>Presupuesto: {formatCOP(week.budget)}</span>
          <span>Restan {formatCOP(Math.max(0, week.remaining))}</span>
        </div>
      </div>

      <div className="fridge-box">
        <div className="fridge-line">
          <Icon name="caja" size={17} />
          <span>
            {list.fridgeCount === 0
              ? 'No has marcado nada en tu despensa'
              : `${list.fridgeCount} ${list.fridgeCount === 1 ? 'cosa ya está' : 'cosas ya están'} en tu despensa`}
          </span>
          <strong>{list.fridgeCount === 0 ? formatCOP(0) : `− ${formatCOP(list.fridgeTotal)}`}</strong>
        </div>
        <div className="to-buy-line">
          <span>A comprar esta semana</span>
          <strong>{formatCOP(list.toBuy)}</strong>
        </div>
      </div>

      <div className="market-layout">
        <div className="accordion">
          {secciones.map((grupo) => {
            const abierta = abiertas.includes(grupo.section);
            const total = grupo.items.reduce((sum, item) => sum + item.cost, 0);
            return (
              <section key={grupo.section} className="acc">
                <button className="acc-head" onClick={() => toggle(grupo.section)} type="button" aria-expanded={abierta}>
                  <Icon name={ICONO[grupo.section] ?? 'caja'} size={17} />
                  {SECTION_LABEL[grupo.section]}
                  <span className="acc-total">{formatCOP(total)}</span>
                  <Icon name="abajo" size={15} className={`chev${abierta ? ' open' : ''}`} />
                </button>
                {abierta && (
                  <div className="acc-items">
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
                        <span className="item-name">{item.name}</span>
                        <span className="item-qty">· {formatQuantity(item.quantity, item.unit)}</span>
                        {item.inFridge && <span className="chip-home">en casa</span>}
                        <span className="item-price">{formatCOP(item.cost)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <aside className="market-aside">
          <Photo src="/fotos/mercado-bolsa.jpg" alt="Bolsa del mercado" />
          <div className="panel">
            <h2>Tu compra</h2>
            <p className="page-sub" style={{ marginTop: 0 }}>
              {list.items.filter((item) => !item.inFridge && item.checked).length} de{' '}
              {list.items.filter((item) => !item.inFridge).length} por comprar marcados.
            </p>
            <div className="market-foot">
              <button className="button ghost" onClick={onShare} type="button">
                <Icon name="compartir" size={15} />
                Compartir
              </button>
              <button className="button primary" onClick={onMarkAll} type="button">
                {list.items.filter((item) => !item.inFridge).every((item) => item.checked) ? 'Reiniciar' : 'Marcar todo'}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
