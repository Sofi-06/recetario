import { useMemo, useState } from 'react';

import {
  MEAL_LABEL,
  RECIPES,
  SECTION_LABEL,
  SECTION_ORDER,
  buildMarketList,
  candidatesFor,
  formatCOP,
  formatQuantity,
  mealCost,
  priceWeek,
  recipeCost,
} from '@recetario/domain';
import type { MealType, PricedWeek, WeekPlan } from '@recetario/domain';

import { WEEKDAYS, dayNumber, shortDate, weekdayIndex } from './dates';
import { DishTile, Icon, Modal, ProgressBar } from './ui';

export function BudgetCard({ week, compact = false }: { week: PricedWeek; compact?: boolean }) {
  const over = week.remaining < 0;
  return (
    <section className={`card budget-card${compact ? ' compact' : ''}`}>
      <div className="card-head">
        <span className="eyebrow">Presupuesto semanal</span>
      </div>
      <div className="budget-amounts">
        <strong className="budget-total">{formatCOP(week.total)}</strong>
        <span className="budget-of">de {formatCOP(week.budget)}</span>
      </div>
      <ProgressBar percent={week.percent} />
      <p className="budget-note">
        {over ? (
          <>
            Te pasaste por {formatCOP(-week.remaining)} · {week.percent}% del presupuesto
          </>
        ) : (
          <>
            Vas {week.percent}% del presupuesto · te quedan {formatCOP(week.remaining)}
          </>
        )}
      </p>
    </section>
  );
}

export function FridgeStrip({
  count,
  discounted,
  onToggle,
}: {
  count: number;
  discounted: boolean;
  onToggle: () => void;
}) {
  return (
    <button className={`fridge-strip${discounted ? ' on' : ''}`} onClick={onToggle} type="button">
      <Icon name="nevera" size={16} />
      <span>
        Ya tienes {count} {count === 1 ? 'cosa' : 'cosas'} en la nevera
      </span>
      <span className="fridge-action">{discounted ? 'descontado' : 'descontar'}</span>
    </button>
  );
}

export function MarketPanel({
  plan,
  full = false,
  onToggleChecked,
  onToggleFridge,
  onMarkAll,
}: {
  plan: WeekPlan;
  full?: boolean;
  onToggleChecked: (id: string) => void;
  onToggleFridge: (id: string) => void;
  onMarkAll: () => void;
}) {
  const [discount, setDiscount] = useState(false);
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const sections = SECTION_ORDER.map((section) => ({
    section,
    items: list.items.filter((item) => item.section === section),
  })).filter((group) => group.items.length > 0);
  const total = discount ? list.toBuy : list.total;
  const allBought = list.checkedCount === list.items.length && list.items.length > 0;

  return (
    <section className={`card market-card${full ? ' full' : ''}`}>
      <div className="card-head">
        <h2 className="card-title">Lista del mercado</h2>
        <span className="pill">{list.items.length} productos</span>
      </div>

      <FridgeStrip count={list.fridgeCount} discounted={discount} onToggle={() => setDiscount((v) => !v)} />

      <div className={`market-sections${full ? ' two-col' : ''}`}>
        {sections.map((group) => (
          <div key={group.section} className="market-section">
            <h3 className="section-label">{SECTION_LABEL[group.section]}</h3>
            <ul className="market-items">
              {group.items.map((item) => (
                <li key={item.productId} className={item.checked ? 'is-checked' : ''}>
                  <button
                    className={`check${item.checked ? ' on' : ''}`}
                    onClick={() => onToggleChecked(item.productId)}
                    aria-label={`Marcar ${item.name}`}
                    aria-pressed={item.checked}
                    type="button"
                  >
                    {item.checked && <Icon name="check" size={12} />}
                  </button>
                  <button
                    className="item-name"
                    onClick={() => onToggleFridge(item.productId)}
                    title={item.inFridge ? 'Quitar de la nevera' : 'Ya lo tengo en la nevera'}
                    type="button"
                  >
                    {item.name}
                    {item.inFridge && <span className="fridge-chip">nevera</span>}
                  </button>
                  <span className="item-qty">{formatQuantity(item.quantity, item.unit)}</span>
                  <span className="item-price">{formatCOP(item.cost)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {discount && (
        <p className="discount-note">Descontaste {formatCOP(list.fridgeTotal)} de lo que ya tienes en casa.</p>
      )}

      <div className="market-total">
        <span>{discount ? 'Te falta comprar' : 'Total estimado'}</span>
        <strong>{formatCOP(total)}</strong>
      </div>

      <button className="button primary block" onClick={onMarkAll} type="button">
        {allBought ? 'Reiniciar compra' : 'Marcar como comprado'}
      </button>
      <p className="footnote">Precios de referencia en Tunja · hoy</p>
    </section>
  );
}

export function WeekTable({
  week,
  onSwap,
}: {
  week: PricedWeek;
  onSwap: (dayIndex: number, mealType: MealType) => void;
}) {
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`;

  return (
    <section className="card week-card">
      <div className="card-head">
        <h2 className="card-title">Tu semana</h2>
        <span className="pill soft">3 comidas al día</span>
      </div>
      <div className="week-rows">
        {week.days.map((day, dayIndex) => {
          const iconFor = (slug: string) => RECIPES.find((r) => r.slug === slug)?.icon ?? 'arroz';
          const isToday = day.date === todayIso;
          return (
            <div key={day.date} className={`week-row${isToday ? ' is-today' : ''}`}>
              <div className="day-cell">
                <span className="day-name">{WEEKDAYS[weekdayIndex(day.date)]}</span>
                <span className="day-date">{shortDate(day.date)}</span>
              </div>
              <div className="meals">
                {day.meals.map((meal) => (
                  <button
                    key={meal.mealType}
                    className="meal-card"
                    onClick={() => onSwap(dayIndex, meal.mealType)}
                    type="button"
                    title={`Cambiar ${MEAL_LABEL[meal.mealType].toLowerCase()}`}
                  >
                    <DishTile icon={iconFor(meal.slug)} />
                    <span className="meal-text">
                      <span className="meal-name">{meal.name}</span>
                      <span className="meal-cost">{formatCOP(meal.cost)}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="day-total">{formatCOP(day.total)}</div>
            </div>
          );
        })}
      </div>
      <div className="week-stats">
        <div>
          <strong>{week.mealCount}</strong>
          <span>comidas planeadas</span>
        </div>
        <div>
          <strong>{week.recipeCount}</strong>
          <span>recetas distintas</span>
        </div>
        <div>
          <strong>{formatCOP(week.averagePerMeal)}</strong>
          <span>promedio por comida</span>
        </div>
      </div>
    </section>
  );
}

export function TipStrip({ week }: { week: PricedWeek }) {
  const dinners = week.days.flatMap((day) =>
    day.meals.filter((meal) => meal.mealType === 'cena').map((meal) => ({ ...meal })),
  );
  const priciest = [...dinners].sort((a, b) => b.cost - a.cost)[0];
  const cheapest = [...dinners].sort((a, b) => a.cost - b.cost)[0];
  const saving = priciest && cheapest ? priciest.cost - cheapest.cost : 0;

  let message: string;
  if (week.remaining < 0) {
    message = `Te pasaste por ${formatCOP(-week.remaining)}. Cambiando la cena más cara (${priciest?.name ?? '—'}) por ${cheapest?.name ?? 'una más económica'} recuperas ${formatCOP(saving)}.`;
  } else if (saving > 0 && week.remaining < week.budget * 0.35) {
    message = `Te quedan ${formatCOP(week.remaining)} del presupuesto. Si cambias la cena más cara (${priciest.name}, ${formatCOP(priciest.cost)}) por ${cheapest.name} (${formatCOP(cheapest.cost)}), te quedan ${formatCOP(week.remaining + saving)}.`;
  } else {
    message = `Te quedan ${formatCOP(week.remaining)} del presupuesto y la lista del mercado suma exactamente lo mismo que el menú: ${formatCOP(week.total)}.`;
  }

  return (
    <div className="tip-strip">
      <Icon name="bombillo" size={16} />
      <span>{message}</span>
    </div>
  );
}

export function SwapDialog({
  plan,
  target,
  onClose,
  onPick,
}: {
  plan: WeekPlan;
  target: { dayIndex: number; mealType: MealType };
  onClose: () => void;
  onPick: (slug: string) => void;
}) {
  const day = plan.days[target.dayIndex];
  const current = day.meals.find((meal) => meal.mealType === target.mealType);
  const currentCost = current ? mealCost(current.slug) : 0;
  const options = useMemo(
    () => candidatesFor(target.mealType, day).sort((a, b) => recipeCost(a) - recipeCost(b)),
    [target.mealType, day],
  );
  const currentName = current ? RECIPES.find((r) => r.slug === current.slug)?.name : '—';

  return (
    <Modal title={`Cambiar ${MEAL_LABEL[target.mealType].toLowerCase()}`} onClose={onClose}>
      <p className="modal-sub">
        Día {dayNumber(day.date)} · ahora: {currentName} ({formatCOP(currentCost)})
      </p>
      <ul className="swap-list">
        {options.map((recipe) => {
          const cost = recipeCost(recipe);
          const delta = cost - currentCost;
          return (
            <li key={recipe.slug}>
              <button className="swap-option" onClick={() => onPick(recipe.slug)} type="button">
                <DishTile icon={recipe.icon} size={38} />
                <span className="swap-text">
                  <span className="swap-name">{recipe.name}</span>
                  <span className="swap-tags">{recipe.tags.join(' · ')}</span>
                </span>
                <span className="swap-cost">
                  {formatCOP(cost)}
                  <em className={delta > 0 ? 'up' : delta < 0 ? 'down' : ''}>
                    {delta === 0 ? 'igual' : `${delta > 0 ? '+' : '−'}${formatCOP(Math.abs(delta))}`}
                  </em>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}

export function MealRow({ name, icon, label, cost }: { name: string; icon: string; label: string; cost: number }) {
  return (
    <div className="today-meal">
      <DishTile icon={icon} size={56} />
      <div className="today-meal-text">
        <span className="eyebrow tiny">{label}</span>
        <strong>{name}</strong>
        <span className="today-cost">{formatCOP(cost)}</span>
      </div>
    </div>
  );
}

export function shareText(plan: WeekPlan): string {
  const list = buildMarketList(plan);
  const week = priceWeek(plan);
  const lines = SECTION_ORDER.flatMap((section) => {
    const items = list.items.filter((item) => item.section === section);
    if (items.length === 0) return [];
    return [
      SECTION_LABEL[section].toUpperCase(),
      ...items.map(
        (item) =>
          `- ${item.name} · ${formatQuantity(item.quantity, item.unit)} · ${formatCOP(item.cost)}${item.inFridge ? ' (ya lo tengo)' : ''}`,
      ),
      '',
    ];
  });
  return [
    'Lista del mercado · Recetario',
    `Semana del ${shortDate(plan.weekStart)} · ${week.mealCount} comidas`,
    '',
    ...lines,
    `Total: ${formatCOP(list.total)}`,
    `Ya en casa: ${formatCOP(list.fridgeTotal)} · falta comprar ${formatCOP(list.toBuy)}`,
  ].join('\n');
}
