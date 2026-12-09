import { useMemo } from 'react';

import { RECIPES_BY_SLUG, buildMarketList, formatCOP, priceWeek } from '@recetario/domain';

import { WEEKDAYS, dayNumber, weekdayIndex } from '../dates';
import { useStore } from '../store';
import { Icon, Photo, Ring } from '../ui';
import { FilledIcon } from '../icons-filled';

export function Inicio({
  nombre,
  onGoMenu,
  onGoLista,
  onGoDespensa,
  onGoRecetas,
}: {
  nombre: string;
  onGoMenu: () => void;
  onGoLista: () => void;
  onGoDespensa: () => void;
  onGoRecetas: () => void;
}) {
  const { plan, regenerate } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const primerNombre = nombre.split(' ')[0] || 'Sofía';

  const generarMenu = () => {
    regenerate();
    onGoMenu();
  };

  return (
    <div className="page page-inicio">
      <div className="hero-foto">
        <img src="/arte/hero.png" alt="" />
      </div>

      <header className="saludo">
        <h1>
          ¡Hola {primerNombre}! <span aria-hidden="true">👋</span>
        </h1>
        <p>Esta semana, come rico y gasta mejor.</p>
      </header>

      <section className="stats">
        <div className="stat sage">
          <span className="stat-icon">
            <FilledIcon name="billetera" size={22} />
          </span>
          <div>
            <div className="stat-value">{formatCOP(week.budget)}</div>
            <div className="stat-label">Presupuesto</div>
          </div>
        </div>
        <div className="stat peach">
          <span className="stat-icon">
            <FilledIcon name="cubiertos" size={22} />
          </span>
          <div>
            <div className="stat-value">{week.mealCount}</div>
            <div className="stat-label">Comidas</div>
          </div>
        </div>
        <div className="stat cream stat-foto">
          <span className="stat-icon">
            <FilledIcon name="carrito" size={22} />
          </span>
          <div>
            <div className="stat-value">{formatCOP(list.total)}</div>
            <div className="stat-label">Mercado estimado</div>
          </div>
        </div>
      </section>

      <div className="inicio-grid">
        <div className="inicio-main">
          <div className="section-head">
            <h2 className="section-title">
              <Icon name="calendario" size={17} />
              Tu menú de esta semana
            </h2>
            <button className="section-link" onClick={onGoMenu} type="button">
              Ver menú completo →
            </button>
          </div>

          <section className="week-strip">
            {week.days.map((day) => {
              const desayuno = day.meals.find((meal) => meal.mealType === 'desayuno') ?? day.meals[0];
              const receta = desayuno ? RECIPES_BY_SLUG.get(desayuno.slug) : undefined;
              return (
                <button key={day.date} className="day-card" onClick={onGoMenu} type="button">
                  <span className="day-card-name">
                    {WEEKDAYS[weekdayIndex(day.date)]} {dayNumber(day.date)}
                  </span>
                  <Photo src={receta?.photo} alt={desayuno?.name ?? 'Plato del día'} />
                  <span className="day-card-dish">{desayuno?.name ?? '—'}</span>
                  <span className="day-card-price">{formatCOP(desayuno?.cost ?? day.total)}</span>
                </button>
              );
            })}
          </section>
        </div>

        <aside className="panel presupuesto-panel">
          <h2 className="panel-title">
            <FilledIcon name="billetera" size={18} />
            Tu presupuesto
          </h2>
          <Ring percent={week.percent} label="del presupuesto" />
          <div className="summary-rows">
            <div>
              <span>Te quedan</span>
              <strong>{formatCOP(Math.max(0, week.remaining))}</strong>
            </div>
            <div className="row">
              <span>Presupuesto total</span>
              <strong style={{ fontSize: 14, fontFamily: 'Inter, sans-serif' }}>{formatCOP(week.budget)}</strong>
            </div>
          </div>
          <button className="btn-generar" onClick={generarMenu} type="button">
            <Icon name="mas" size={16} />
            Generar menú
          </button>
        </aside>
      </div>

      <section className="accesos">
        <button className="acceso" onClick={onGoLista} type="button">
          <span className="acceso-icon">
            <FilledIcon name="carrito" size={19} />
          </span>
          <span className="acceso-text">
            <strong>Tu lista del mercado</strong>
            <span>Todos los ingredientes de tu menú</span>
          </span>
          <Icon name="adelante" size={15} />
        </button>
        <button className="acceso" onClick={onGoDespensa} type="button">
          <span className="acceso-icon">
            <FilledIcon name="caja" size={19} />
          </span>
          <span className="acceso-text">
            <strong>Mi despensa</strong>
            <span>Gestiona lo que ya tienes en casa</span>
          </span>
          <Icon name="adelante" size={15} />
        </button>
        <button className="acceso" onClick={onGoRecetas} type="button">
          <span className="acceso-icon">
            <FilledIcon name="gorro" size={19} />
          </span>
          <span className="acceso-text">
            <strong>Explora recetas</strong>
            <span>Descubre más opciones deliciosas</span>
          </span>
          <Icon name="adelante" size={15} />
        </button>
      </section>
    </div>
  );
}
