import { useMemo } from 'react';

import { RECIPES_BY_SLUG, formatCOP, priceWeek } from '@recetario/domain';
import type { MealType } from '@recetario/domain';

import { WEEKDAYS, shortDate, weekdayIndex } from '../dates';
import { useStore } from '../store';
import { Icon, Photo, Ring } from '../ui';

export function MenuSemanal({
  onOpenRecipe,
  onEditDay,
}: {
  onOpenRecipe: (slug: string) => void;
  onEditDay: (dayIndex: number) => void;
}) {
  const { plan } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);

  return (
    <div className="page">
      <div className="section-head">
        <div>
          <h1 className="page-title">Mi menú semanal</h1>
          <p className="page-sub">Semana del {shortDate(plan.weekStart)} · 1 persona</p>
        </div>
        <button className="button ghost" onClick={() => onEditDay(0)} type="button">
          <Icon name="lapiz" size={15} />
          Editar menú
        </button>
      </div>

      <div className="menu-layout">
        <div className="day-list">
          {week.days.map((day, dayIndex) => (
            <section key={day.date} className="day-block">
              <header className="day-block-head">
                <span>
                  {WEEKDAYS[weekdayIndex(day.date)]} {shortDate(day.date)}
                </span>
                <button
                  className="icon-button"
                  onClick={() => onEditDay(dayIndex)}
                  type="button"
                  aria-label={`Editar ${WEEKDAYS[weekdayIndex(day.date)]}`}
                >
                  <Icon name="lapiz" size={14} />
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
                      <Photo src={receta?.photo} alt={receta?.name ?? meal.name} ratio="16 / 11" />
                      <span className="meal-name">{meal.name}</span>
                      <span className="meal-price">{formatCOP(meal.cost)}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <aside className="summary-card">
          <h2>Resumen de la semana</h2>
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
            <div className="row">
              <span>Costo del menú</span>
              <strong style={{ fontSize: 14, fontFamily: 'Inter, sans-serif' }}>{formatCOP(week.total)}</strong>
            </div>
          </div>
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
