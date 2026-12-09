import { useMemo } from 'react';

import { RECIPES_BY_SLUG, buildMarketList, formatCOP, priceWeek } from '@recetario/domain';

import { WEEKDAYS, dayNumber, weekdayIndex } from '../dates';
import { useStore } from '../store';
import { Icon, Photo, Ring } from '../ui';

const ORDEN = ['desayuno', 'almuerzo', 'cena'] as const;

const ETIQUETA: Record<string, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
};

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
          const comidas = ORDEN.map((tipo) => day.meals.find((meal) => meal.mealType === tipo)).filter(
            (meal): meal is NonNullable<typeof meal> => Boolean(meal),
          );
          return (
            <button key={day.date} className="day-card" onClick={onGoMenu} type="button">
              <span className="day-card-name">
                {WEEKDAYS[weekdayIndex(day.date)]} {dayNumber(day.date)}
              </span>
              <span className="day-card-meals">
                {comidas.map((meal) => {
                  const receta = RECIPES_BY_SLUG.get(meal.slug);
                  return (
                    <span key={meal.mealType} className="day-meal">
                      <Photo src={receta?.photo} alt={receta?.name ?? meal.name} />
                      <span className="day-meal-text">
                        <span className="day-meal-label">{ETIQUETA[meal.mealType] ?? meal.mealType}</span>
                        <span className="day-meal-name">{meal.name}</span>
                      </span>
                      <span className="day-meal-price">{formatCOP(meal.cost)}</span>
                    </span>
                  );
                })}
              </span>
              <span className="day-card-total">
                <span>Total del día</span>
                <strong>{formatCOP(day.total)}</strong>
              </span>
            </button>
          );
        })}
      </section>

      <section className="budget-band">
        <div className="budget-ring">
          <Ring percent={week.percent} label="del presupuesto" />
        </div>
        <div className="budget-copy">
          <h2>Así va tu presupuesto</h2>
          <p>
            Llevas <strong>{formatCOP(week.total)}</strong> en comida esta semana y te quedan{' '}
            <strong>{formatCOP(Math.max(0, week.remaining))}</strong> de {formatCOP(week.budget)}.
          </p>
        </div>
        <div className="budget-figures">
          <div>
            <span>Presupuesto</span>
            <strong>{formatCOP(week.budget)}</strong>
          </div>
          <div>
            <span>Mercado estimado</span>
            <strong>{formatCOP(list.total)}</strong>
          </div>
          <div>
            <span>Comidas planeadas</span>
            <strong>{week.mealCount}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}
