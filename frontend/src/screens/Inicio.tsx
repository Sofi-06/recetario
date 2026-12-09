import { useMemo } from 'react';

import { RECIPES_BY_SLUG, buildMarketList, formatCOP, priceWeek } from '@recetario/domain';

import { WEEKDAYS, dayNumber, weekdayIndex } from '../dates';
import { useStore } from '../store';
import { Icon, Photo, Ring } from '../ui';

const DIAS_LARGOS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export function Inicio({
  nombre,
  onGoMenu,
  onGo,
}: {
  nombre: string;
  onGoMenu: () => void;
  onGo: (tab: 'lista' | 'despensa' | 'recetas') => void;
}) {
  const { plan } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const primerNombre = nombre.split(' ')[0] || 'Sofi';

  return (
    <div className="page page-inicio">
      <header className="saludo">
        <span className="saludo-hola">Buenos días, {primerNombre} 👋</span>
        <h1>Come rico. Gasta mejor.</h1>
        <p>Tu semana organizada, sin salirte del presupuesto.</p>
      </header>

      <section className="stats">
        <div className="stat sage">
          <span className="stat-icon">
            <Icon name="billetera" size={20} />
          </span>
          <div>
            <div className="stat-label">Presupuesto semanal</div>
            <div className="stat-value">{formatCOP(week.budget)}</div>
          </div>
        </div>
        <div className="stat peach">
          <span className="stat-icon">
            <Icon name="cubiertos" size={20} />
          </span>
          <div>
            <div className="stat-value">{week.mealCount} comidas</div>
            <div className="stat-label">para toda la semana</div>
          </div>
        </div>
        <div className="stat cream">
          <span className="stat-icon">
            <Icon name="carrito" size={20} />
          </span>
          <div>
            <div className="stat-label">Mercado estimado</div>
            <div className="stat-value">{formatCOP(list.total)}</div>
          </div>
        </div>
      </section>

      <div className="inicio-grid">
        <section className="panel semana">
          <div className="panel-head">
            <h2 className="section-title">
              <Icon name="calendario" size={17} />
              Tu menú de esta semana
            </h2>
            <button className="section-link" onClick={onGoMenu} type="button">
              Ver todas las recetas →
            </button>
          </div>
          <div className="semana-cols">
            {week.days.map((day) => (
              <div key={day.date} className="dia-col">
                <span className="dia-pill">{DIAS_LARGOS[weekdayIndex(day.date)]}</span>
                {day.meals.map((meal) => {
                  const receta = RECIPES_BY_SLUG.get(meal.slug);
                  return (
                    <button
                      key={meal.mealType}
                      className="plato-mini"
                      onClick={onGoMenu}
                      type="button"
                      title={`${meal.name} · ${WEEKDAYS[weekdayIndex(day.date)]} ${dayNumber(day.date)}`}
                    >
                      <Photo src={receta?.photo} alt={meal.name} ratio="16 / 11" />
                      <span className="plato-mini-name">{meal.name}</span>
                      <span className="plato-mini-price">{formatCOP(meal.cost)}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </section>

        <aside className="panel presupuesto">
          <h2 className="section-title">
            <Icon name="porciones" size={16} />
            Tu presupuesto
          </h2>
          <Ring percent={week.percent} label="del presupuesto" />
          <div className="presupuesto-quedan">
            <span>Te quedan</span>
            <strong>{formatCOP(Math.max(0, week.remaining))}</strong>
          </div>
          <p className="presupuesto-total">Presupuesto total: {formatCOP(week.budget)}</p>
          <button className="btn-generar" onClick={onGoMenu} type="button">
            <Icon name="ajustes" size={15} />
            Generar menú
          </button>
        </aside>
      </div>

      <section className="accesos">
        <button className="acceso" onClick={() => onGo('lista')} type="button">
          <span className="acceso-icon">
            <Icon name="carrito" size={18} />
          </span>
          <span className="acceso-text">
            <strong>Tu lista del mercado</strong>
            <span>Todos los ingredientes de tu menú</span>
          </span>
          <Icon name="adelante" size={15} />
        </button>
        <button className="acceso" onClick={() => onGo('despensa')} type="button">
          <span className="acceso-icon">
            <Icon name="caja" size={18} />
          </span>
          <span className="acceso-text">
            <strong>Mi despensa</strong>
            <span>Gestiona lo que ya tienes en casa</span>
          </span>
          <Icon name="adelante" size={15} />
        </button>
        <button className="acceso" onClick={() => onGo('recetas')} type="button">
          <span className="acceso-icon">
            <Icon name="gorro" size={18} />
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
