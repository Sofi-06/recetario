import { useMemo } from 'react';

import { RECIPES_BY_SLUG, buildMarketList, formatCOP, priceWeek } from '@recetario/domain';

import { WEEKDAYS, dayNumber, weekdayIndex } from '../dates';
import { useStore } from '../store';
import { Icon, Photo } from '../ui';

export function Inicio({ nombre, onGoMenu }: { nombre: string; onGoMenu: () => void }) {
  const { plan } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const primerNombre = nombre.split(' ')[0] || 'Sofi';

  return (
    <div className="page">
      <header className="greeting-row">
        <div className="greeting">
          <h1>
            ¡Hola {primerNombre}! <span aria-hidden="true">👋</span>
          </h1>
          <p>Esta semana, come rico y gasta mejor.</p>
        </div>
        <Photo className="greeting-photo" src="/fotos/arroz-con-pollo.jpg" alt="Plato de la semana" />
      </header>

      <section className="stats">
        <div className="stat sage">
          <span className="stat-icon">
            <Icon name="billetera" size={17} />
          </span>
          <div>
            <div className="stat-value">{formatCOP(week.budget)}</div>
            <div className="stat-label">Presupuesto</div>
          </div>
        </div>
        <div className="stat peach">
          <span className="stat-icon">
            <Icon name="cubiertos" size={17} />
          </span>
          <div>
            <div className="stat-value">{week.mealCount}</div>
            <div className="stat-label">Comidas</div>
          </div>
        </div>
        <div className="stat cream">
          <span className="stat-icon">
            <Icon name="carrito" size={17} />
          </span>
          <div>
            <div className="stat-value">{formatCOP(list.total)}</div>
            <div className="stat-label">Mercado estimado</div>
          </div>
        </div>
      </section>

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
          const almuerzo = day.meals.find((meal) => meal.mealType === 'almuerzo') ?? day.meals[0];
          const receta = almuerzo ? RECIPES_BY_SLUG.get(almuerzo.slug) : undefined;
          return (
            <button key={day.date} className="day-card" onClick={onGoMenu} type="button">
              <span className="day-card-name">
                {WEEKDAYS[weekdayIndex(day.date)]} {dayNumber(day.date)}
              </span>
              <Photo src={receta?.photo} alt={receta?.name ?? 'Plato del día'} />
              <span className="day-card-dish">{almuerzo?.name ?? '—'}</span>
              <span className="day-card-price">{formatCOP(almuerzo?.cost ?? day.total)}</span>
            </button>
          );
        })}
      </section>
    </div>
  );
}
