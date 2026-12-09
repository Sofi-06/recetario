import { useMemo } from 'react';

import { RECIPES_BY_SLUG, formatCOP, priceWeek } from '@recetario/domain';
import type { MealType } from '@recetario/domain';

import { WEEKDAYS_LONG, longDate, weekdayIndex } from '../dates';
import { useStore } from '../store';
import { Icon, Photo, Ring } from '../ui';

export function MenuSemanal({
  onBack,
  onOpenRecipe,
  onEditDay,
}: {
  onBack: () => void;
  onOpenRecipe: (slug: string) => void;
  onEditDay: (dayIndex: number) => void;
}) {
  const { plan } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);

  return (
    <div className="page page-menu">
      <header className="menu-heading">
        <div className="menu-heading-title">
          <button className="menu-back" type="button" onClick={onBack} aria-label="Volver a Inicio">
            <Icon name="atras" size={23} />
          </button>
          <h1 className="page-title">Mi menú semanal</h1>
        </div>
        <button className="button menu-edit" onClick={() => onEditDay(0)} type="button">
          <Icon name="lapiz" size={18} />
          Editar menú
        </button>
      </header>

      <div className="menu-layout">
        <div className="day-list">
          {week.days.map((day, dayIndex) => (
            <section key={day.date} className="day-block">
              <header className="day-block-head">
                <time dateTime={day.date} title={longDate(day.date)}>
                  {WEEKDAYS_LONG[weekdayIndex(day.date)]}
                </time>
                <button
                  className="icon-button"
                  onClick={() => onEditDay(dayIndex)}
                  type="button"
                  aria-label={`Editar ${WEEKDAYS_LONG[weekdayIndex(day.date)]}`}
                >
                  <Icon name="adelante" size={16} />
                </button>
              </header>
              <div className="meal-grid">
                {day.meals.map((meal) => {
                  const receta = RECIPES_BY_SLUG.get(meal.slug);
                  return (
                    <button
                      key={meal.mealType}
                      className="meal-cell"
                      onClick={() => onOpenRecipe(meal.slug)}
                      type="button"
                    >
                      <span className="meal-label">{labelDe(meal.mealType)}</span>
                      <Photo src={receta?.photo} alt={receta?.name ?? meal.name} />
                      <span className="meal-name">{meal.name}</span>
                      <span className="meal-price">{formatCOP(meal.cost)}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <aside className="summary-card" aria-label="Resumen de la semana">
          <h2>Resumen de la semana</h2>
          <Ring percent={week.percent} label="del presupuesto" />
          <div className="summary-rows">
            <div className="summary-remaining">
              <span>Te quedan</span>
              <strong>{formatCOP(Math.max(0, week.remaining))}</strong>
            </div>
            <div className="row">
              <span>Presupuesto total:</span>
              <strong>{formatCOP(week.budget)}</strong>
            </div>
          </div>
          <img className="summary-leaves" src="/arte/summary-leaves.svg" alt="" />
        </aside>
      </div>
    </div>
  );
}

function labelDe(mealType: MealType): string {
  if (mealType === 'desayuno') return 'Desayuno';
  if (mealType === 'almuerzo') return 'Almuerzo';
  return 'Cena';
}
