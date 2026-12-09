import { useMemo } from 'react';

import { RECIPES_BY_SLUG, buildMarketList, formatCOP, priceWeek } from '@recetario/domain';

import { WEEKDAYS, longDate, weekdayIndex } from '../dates';
import { useStore } from '../store';
import { Icon, Photo } from '../ui';
import { FilledIcon } from '../icons-filled';

export function Inicio({ nombre, onGoMenu }: { nombre: string; onGoMenu: () => void }) {
  const { plan } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const primerNombre = nombre.split(' ')[0] || 'Sofía';

  return (
    <div className="page page-inicio">
      <div className="hero-foto" aria-hidden="true">
        <img src="/arte/hero.png" alt="" />
      </div>

      <header className="saludo">
        <h1>
          ¡Hola {primerNombre}! <span aria-hidden="true">👋</span>
        </h1>
        <p>Esta semana, come rico y gasta mejor.</p>
      </header>

      <section className="stats" aria-label="Resumen de tu semana">
        <div className="stat sage">
          <span className="stat-icon">
            <FilledIcon name="billetera" size={44} />
          </span>
          <div>
            <div className="stat-value">{formatCOP(week.budget)}</div>
            <div className="stat-label">Presupuesto</div>
          </div>
        </div>
        <div className="stat peach">
          <span className="stat-icon">
            <FilledIcon name="cubiertos" size={44} />
          </span>
          <div>
            <div className="stat-value">{week.mealCount}</div>
            <div className="stat-label">Comidas</div>
          </div>
        </div>
        <div className="stat cream stat-foto">
          <span className="stat-icon">
            <Icon name="carrito" size={44} />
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
              <Icon name="calendario" size={23} />
              Tu menú de esta semana
            </h2>
            <button className="section-link" onClick={onGoMenu} type="button">
              Ver menú completo <Icon name="adelante" size={17} />
            </button>
          </div>

          <section className="week-strip" aria-label="Tu menú de lunes a domingo">
            {week.days.map((day) => {
              const desayuno = day.meals.find((meal) => meal.mealType === 'desayuno') ?? day.meals[0];
              const receta = desayuno ? RECIPES_BY_SLUG.get(desayuno.slug) : undefined;
              return (
                <button
                  key={day.date}
                  className="day-card"
                  onClick={onGoMenu}
                  type="button"
                  aria-label={`${WEEKDAYS[weekdayIndex(day.date)]}, ${longDate(day.date)}: ${desayuno?.name ?? 'Ver menú'}`}
                >
                  <time className="day-card-name" dateTime={day.date}>
                    {WEEKDAYS[weekdayIndex(day.date)]}
                  </time>
                  <Photo src={receta?.photo} alt={desayuno?.name ?? 'Plato del día'} />
                  <span className="day-card-dish">{desayuno?.name ?? '—'}</span>
                  <span className="day-card-price">{formatCOP(desayuno?.cost ?? day.total)}</span>
                </button>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}
