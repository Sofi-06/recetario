import { useMemo, useState } from 'react';

import {
  MEAL_LABEL,
  MENU_STYLE_LABEL,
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

import { initials, useAuth } from './auth/AuthContext';
import { BudgetCard, MarketPanel, MealRow, StyleChips, TipStrip, WeekTable } from './components';
import { WEEKDAYS, WEEKDAYS_LONG, dayNumber, longDate, shortDate, todayISO, weekdayIndex, weekRangeLabel } from './dates';
import { useStore } from './store';
import { DishTile, Icon, ProgressBar } from './ui';

export function MenuPage({
  onSwap,
  onShare,
  onOpenRecipe,
  onOpenShopping,
  onOpenFridge,
}: {
  onSwap: (dayIndex: number, mealType: MealType) => void;
  onShare: () => void;
  onOpenRecipe: (slug: string) => void;
  onOpenShopping: () => void;
  onOpenFridge: () => void;
}) {
  const {
    plan,
    style,
    regenerate,
    setStyle,
    goToWeek,
    goToToday,
    isCurrentWeek,
    toggleChecked,
    toggleFridge,
    markAllBought,
  } = useStore();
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
          <button className="button ghost" onClick={onShare} type="button">
            <Icon name="compartir" size={16} />
            Compartir lista
          </button>
          <button className="button primary" onClick={onOpenShopping} type="button">
            <Icon name="canasta" size={16} />
            Ir al mercado
          </button>
        </div>
      </header>

      <div className="week-nav">
        <button className="icon-button" onClick={() => goToWeek(-1)} type="button" aria-label="Semana anterior">
          <Icon name="atras" size={18} />
        </button>
        <div className="week-nav-label">
          <strong>Semana del {shortDate(plan.weekStart)}</strong>
          <span>
            {isCurrentWeek ? 'esta semana' : 'otra semana'} · {MENU_STYLE_LABEL[style].toLowerCase()}
          </span>
        </div>
        <button className="icon-button" onClick={() => goToWeek(1)} type="button" aria-label="Semana siguiente">
          <Icon name="adelante" size={18} />
        </button>
        {!isCurrentWeek && (
          <button className="button ghost small" onClick={goToToday} type="button">
            Hoy
          </button>
        )}
      </div>

      <div className="content-grid">
        <div className="col-main">
          <WeekTable week={week} onSwap={onSwap} onOpenRecipe={onOpenRecipe} />
          <TipStrip week={week} />
        </div>
        <aside className="col-side">
          <BudgetCard week={week} />
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Cómo armo el menú</h2>
            </div>
            <StyleChips style={style} onChange={setStyle} />
            <button className="button ghost block" onClick={() => regenerate()} type="button">
              <Icon name="cambiar" size={16} />
              Regenerar menú
            </button>
            <p className="footnote">Mismo presupuesto, otra combinación de platos.</p>
          </section>
          <MarketPanel
            plan={plan}
            onToggleChecked={toggleChecked}
            onToggleFridge={toggleFridge}
            onMarkAll={markAllBought}
            onOpenFridge={onOpenFridge}
          />
        </aside>
      </div>
    </div>
  );
}

export function ListaPage({
  onShare,
  onOpenShopping,
  onOpenFridge,
}: {
  onShare: () => void;
  onOpenShopping: () => void;
  onOpenFridge: () => void;
}) {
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
          <button className="button primary" onClick={onOpenShopping} type="button">
            <Icon name="canasta" size={16} />
            Ir al mercado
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
            onOpenFridge={onOpenFridge}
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
            <button className="button ghost block" onClick={onOpenFridge} type="button">
              <Icon name="nevera" size={16} />
              Editar mi nevera
            </button>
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
          <button className="button primary" onClick={() => regenerate()} type="button">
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

const RECIPE_FILTERS: Array<{ id: 'todas' | MealType; label: string }> = [
  { id: 'todas', label: 'Todas' },
  { id: 'desayuno', label: 'Desayunos' },
  { id: 'almuerzo', label: 'Almuerzos' },
  { id: 'cena', label: 'Cenas' },
];

export function RecetasPage({ onOpenRecipe }: { onOpenRecipe: (slug: string) => void }) {
  const [filter, setFilter] = useState<'todas' | MealType>('todas');
  const recipes = useMemo(
    () =>
      [...RECIPES]
        .filter((recipe) => filter === 'todas' || recipe.mealTypes.includes(filter))
        .sort((a, b) => recipeCost(a) - recipeCost(b)),
    [filter],
  );

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Recetas guardadas</span>
          <h1 className="page-title">El recetario</h1>
          <p className="page-sub">{RECIPES.length} recetas con precio calculado por ingredientes</p>
        </div>
      </header>
      <div className="chips filters">
        {RECIPE_FILTERS.map((option) => (
          <button
            key={option.id}
            className={`chip${filter === option.id ? ' on' : ''}`}
            onClick={() => setFilter(option.id)}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <article key={recipe.slug} className="card recipe-card">
            <button className="recipe-open" onClick={() => onOpenRecipe(recipe.slug)} type="button">
              <div className="recipe-head">
                <DishTile icon={recipe.icon} size={48} />
                <div>
                  <h3>{recipe.name}</h3>
                  <p className="recipe-meta">
                    {formatCOP(recipeCost(recipe))} · {recipe.minutes} min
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
              <span className="recipe-cta">Ver la receta</span>
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

export function TodayView({
  onShare,
  onGoToTab,
  onOpenRecipe,
}: {
  onShare: () => void;
  onGoToTab: (tab: 'lista' | 'presupuesto' | 'perfil') => void;
  onOpenRecipe: (slug: string) => void;
}) {
  const { plan, markAllBought } = useStore();
  const { user } = useAuth();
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
  const firstName = (user?.name ?? 'Sofi').split(' ')[0];

  return (
    <div className="mobile-page">
      <header className="mobile-head">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="hoja" size={16} />
          </span>
          <span className="brand-name">Recetario</span>
        </div>
        <button className="avatar" onClick={() => onGoToTab('perfil')} type="button" aria-label="Tu perfil">
          {initials(user?.name ?? 'Sofi')}
        </button>
      </header>

      <span className="eyebrow">Hoy · {WEEKDAYS_LONG[weekdayIndex(day.date)]}</span>
      <h1 className="page-title mobile-title">Hola, {firstName}</h1>
      <p className="page-sub mobile-sub">{longDate(day.date)}</p>

      <BudgetCard week={week} compact />

      <h2 className="section-title">Comidas de hoy</h2>
      <div className="today-list">
        {day.meals.map((meal) => {
          const recipe = RECIPES.find((r) => r.slug === meal.slug);
          return (
            <MealRow
              key={meal.mealType}
              name={meal.name}
              icon={recipe?.icon ?? 'arroz'}
              label={MEAL_LABEL[meal.mealType]}
              cost={meal.cost}
              minutes={recipe?.minutes ?? 0}
              onOpen={() => onOpenRecipe(meal.slug)}
            />
          );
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
