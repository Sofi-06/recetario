import { useMemo, useState } from 'react';

import {
  PRODUCTS_BY_ID,
  formatAmount,
  RECIPES,
  buildMarketList,
  formatCOP,
  formatQuantity,
  priceWeek,
  recipeCost,
} from '@recetario/domain';
import type { MealType } from '@recetario/domain';

import { BudgetCard, MarketPanel, MealRow, TipStrip, WeekTable } from './components';
import { WEEKDAYS, WEEKDAYS_LONG, dayNumber, longDate, shortDate, todayISO, weekdayIndex, weekRangeLabel } from './dates';
import { useStore } from './store';
import { DishTile, Icon, ProgressBar } from './ui';

export function MenuPage({
  onSwap,
  onShare,
}: {
  onSwap: (dayIndex: number, mealType: MealType) => void;
  onShare: () => void;
}) {
  const { plan, regenerate, toggleChecked, toggleFridge, markAllBought } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Plan de la semana</span>
          <h1 className="page-title">{weekRangeLabel(plan.weekStart)}</h1>
          <p className="page-sub">
            {week.mealCount} comidas · 1 persona · mercado de Tunja
          </p>
        </div>
        <div className="page-actions">
          <button className="button ghost" onClick={regenerate} type="button">
            <Icon name="cambiar" size={16} />
            Regenerar menú
          </button>
          <button className="button primary" onClick={onShare} type="button">
            <Icon name="compartir" size={16} />
            Compartir lista
          </button>
        </div>
      </header>

      <div className="content-grid">
        <div className="col-main">
          <WeekTable week={week} onSwap={onSwap} />
          <TipStrip week={week} />
        </div>
        <aside className="col-side">
          <BudgetCard week={week} />
          <MarketPanel
            plan={plan}
            onToggleChecked={toggleChecked}
            onToggleFridge={toggleFridge}
            onMarkAll={markAllBought}
          />
        </aside>
      </div>
    </div>
  );
}

export function ListaPage({ onShare }: { onShare: () => void }) {
  const { plan, toggleChecked, toggleFridge, markAllBought } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);
  const list = useMemo(() => buildMarketList(plan), [plan]);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Lista del mercado</span>
          <h1 className="page-title">Lo que hay que comprar</h1>
          <p className="page-sub">
            {list.items.length} productos para {week.mealCount} comidas · {formatCOP(list.total)}
          </p>
        </div>
        <div className="page-actions">
          <button className="button ghost" onClick={onShare} type="button">
            <Icon name="compartir" size={16} />
            Compartir lista
          </button>
        </div>
      </header>

      <div className="content-grid lista">
        <div className="col-main">
          <MarketPanel
            plan={plan}
            full
            onToggleChecked={toggleChecked}
            onToggleFridge={toggleFridge}
            onMarkAll={markAllBought}
          />
        </div>
        <aside className="col-side">
          <BudgetCard week={week} />
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Cómo se arma</h2>
            </div>
            <p className="muted-text">
              La lista sale de los ingredientes de las 21 comidas de la semana, agrupados por sección del
              mercado. Si cambias un plato en el menú, la lista se recalcula sola.
            </p>
            <ul className="legend">
              <li>
                <span className="dot sage" /> Marcado: ya lo compraste
              </li>
              <li>
                <span className="dot sand" /> En la nevera: no hay que comprarlo
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

const BUDGET_CHIPS = [100000, 120000, 140000, 160000];

export function PresupuestoPage() {
  const { plan, setBudget, regenerate } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);
  const [draft, setDraft] = useState(String(plan.budget));

  const commit = () => {
    const digits = Number(draft.replace(/[^\d]/g, '')) || 0;
    setBudget(digits);
    setDraft(String(digits));
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Presupuesto</span>
          <h1 className="page-title">Cuánto puedes gastar</h1>
          <p className="page-sub">Semana del {shortDate(plan.weekStart)} · mercado de Tunja</p>
        </div>
        <div className="page-actions">
          <button className="button primary" onClick={regenerate} type="button">
            <Icon name="cambiar" size={16} />
            Regenerar con este presupuesto
          </button>
        </div>
      </header>

      <div className="content-grid">
        <div className="col-main">
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Presupuesto semanal</h2>
              <span className="pill soft">{week.percent}% usado</span>
            </div>
            <label className="budget-input">
              <span className="eyebrow tiny">Tu tope de la semana</span>
              <div className="input-row">
                <span className="currency">$</span>
                <input
                  inputMode="numeric"
                  value={formatAmount(Number(draft.replace(/[^\d]/g, '')) || 0)}
                  onChange={(event) => setDraft(event.target.value)}
                  onBlur={commit}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') commit();
                  }}
                  aria-label="Presupuesto semanal en pesos"
                />
              </div>
            </label>
            <div className="chips">
              {BUDGET_CHIPS.map((value) => (
                <button
                  key={value}
                  className={`chip${plan.budget === value ? ' on' : ''}`}
                  onClick={() => {
                    setBudget(value);
                    setDraft(String(value));
                  }}
                  type="button"
                >
                  {formatCOP(value)}
                </button>
              ))}
            </div>
            <ProgressBar percent={week.percent} />
            <div className="budget-split">
              <div>
                <strong>{formatCOP(week.total)}</strong>
                <span>menú de la semana</span>
              </div>
              <div>
                <strong>{formatCOP(Math.max(0, week.remaining))}</strong>
                <span>{week.remaining < 0 ? 'te pasaste' : 'te queda'}</span>
              </div>
              <div>
                <strong>{formatCOP(week.averagePerMeal)}</strong>
                <span>promedio por comida</span>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Día por día</h2>
            </div>
            <ul className="day-bars">
              {week.days.map((day) => {
                const maxDay = Math.max(...week.days.map((d) => d.total), 1);
                const share = Math.round((day.total / maxDay) * 100);
                return (
                  <li key={day.date}>
                    <span className="day-bar-label">
                      {WEEKDAYS[weekdayIndex(day.date)]} {dayNumber(day.date)}
                    </span>
                    <span className="day-bar">
                      <span style={{ width: `${share}%` }} />
                    </span>
                    <span className="day-bar-value">{formatCOP(day.total)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
        <aside className="col-side">
          <TipStrip week={week} />
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Cómo se calcula</h2>
            </div>
            <p className="muted-text">
              Cada plato tiene el precio de sus ingredientes al mercado de plaza. La lista del mercado suma esos
              mismos ingredientes, así que el total de la semana y el total de la lista dan igual al peso.
            </p>
            <ul className="legend">
              <li>
                <span className="dot sage" /> Menú: {formatCOP(week.total)}
              </li>
              <li>
                <span className="dot sand" /> Lista del mercado: {formatCOP(week.total)}
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

export function RecetasPage() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Recetas guardadas</span>
          <h1 className="page-title">El recetario</h1>
          <p className="page-sub">{RECIPES.length} recetas con precio calculado por ingredientes</p>
        </div>
      </header>
      <div className="recipe-grid">
        {[...RECIPES]
          .sort((a, b) => recipeCost(a) - recipeCost(b))
          .map((recipe) => (
            <article key={recipe.slug} className="card recipe-card">
              <div className="recipe-head">
                <DishTile icon={recipe.icon} size={48} />
                <div>
                  <h3>{recipe.name}</h3>
                  <p className="recipe-meta">
                    {recipe.mealTypes.join(' · ')} · {formatCOP(recipeCost(recipe))}
                  </p>
                </div>
              </div>
              <ul className="recipe-lines">
                {recipe.lines.map((line) => {
                  const product = PRODUCTS_BY_ID.get(line.productId);
                  return (
                    <li key={line.productId}>
                      <span>{product?.name ?? line.productId}</span>
                      <span>{formatQuantity(line.quantity, product?.unit ?? 'u')}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="recipe-tags">
                {recipe.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
      </div>
    </div>
  );
}

export function TodayView({ onShare, onGoToTab }: { onShare: () => void; onGoToTab: (tab: 'lista' | 'presupuesto') => void }) {
  const { plan, markAllBought } = useStore();
  const week = useMemo(() => priceWeek(plan), [plan]);
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const today = todayISO();
  const index = Math.max(
    0,
    plan.days.findIndex((day) => day.date === today),
  );
  const day = week.days[index];
  const nextDays = [1, 2, 3]
    .map((offset) => week.days[index + offset])
    .filter(Boolean)
    .slice(0, 3);
  const top = [...list.items].sort((a, b) => b.cost - a.cost).slice(0, 3);

  return (
    <div className="mobile-page">
      <header className="mobile-head">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="hoja" size={16} />
          </span>
          <span className="brand-name">Recetario</span>
        </div>
        <div className="avatar">ST</div>
      </header>

      <span className="eyebrow">Hoy · {WEEKDAYS_LONG[weekdayIndex(day.date)]}</span>
      <h1 className="page-title mobile-title">{longDate(day.date)}</h1>

      <BudgetCard week={week} compact />

      <h2 className="section-title">Comidas de hoy</h2>
      <div className="today-list">
        {day.meals.map((meal) => {
          const icon = RECIPES.find((r) => r.slug === meal.slug)?.icon ?? 'arroz';
          const label = meal.mealType === 'desayuno' ? 'Desayuno' : meal.mealType === 'almuerzo' ? 'Almuerzo' : 'Cena';
          return <MealRow key={meal.mealType} name={meal.name} icon={icon} label={label} cost={meal.cost} />;
        })}
      </div>

      <h2 className="section-title">Próximos días</h2>
      <div className="next-days">
        {nextDays.map((next) => {
          const lunch = next.meals.find((meal) => meal.mealType === 'almuerzo') ?? next.meals[0];
          return (
            <div key={next.date} className="next-day">
              <strong>
                {WEEKDAYS[weekdayIndex(next.date)]} {dayNumber(next.date)}
              </strong>
              <span>{lunch?.name}</span>
            </div>
          );
        })}
      </div>

      <button className="fridge-strip mobile" onClick={() => onGoToTab('lista')} type="button">
        <Icon name="nevera" size={16} />
        <span>
          Ya tienes {list.fridgeCount} cosas en la nevera
        </span>
        <span className="fridge-action">descontar</span>
      </button>

      <section className="card mobile-market">
        <div className="card-head">
          <h2 className="card-title">Lista del mercado</h2>
        </div>
        <ul className="market-items">
          {top.map((item) => (
            <li key={item.productId}>
              <span className="item-name static">{item.name}</span>
              <span className="item-qty">{formatQuantity(item.quantity, item.unit)}</span>
              <span className="item-price">{formatCOP(item.cost)}</span>
            </li>
          ))}
        </ul>
        <button className="link-row" onClick={() => onGoToTab('lista')} type="button">
          <span>Ver los {list.items.length} productos</span>
          <strong>{formatCOP(list.total)}</strong>
        </button>
        <div className="mobile-actions">
          <button className="button ghost" onClick={onShare} type="button">
            <Icon name="compartir" size={16} />
            Compartir
          </button>
          <button className="button primary" onClick={markAllBought} type="button">
            Marcar comprado
          </button>
        </div>
      </section>
    </div>
  );
}
