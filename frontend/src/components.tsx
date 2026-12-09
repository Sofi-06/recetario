import { useMemo, useState } from 'react';

import {
  MEAL_LABEL,
  PANTRY_SUGGESTIONS,
  PRODUCTS,
  PRODUCTS_BY_ID,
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
import type { MealType, MenuStyle, PricedWeek, WeekPlan } from '@recetario/domain';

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
  onOpenFridge,
}: {
  plan: WeekPlan;
  full?: boolean;
  onToggleChecked: (id: string) => void;
  onToggleFridge: (id: string) => void;
  onMarkAll: () => void;
  onOpenFridge?: () => void;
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
      {onOpenFridge && (
        <button className="link-inline" onClick={onOpenFridge} type="button">
          Editar lo que tengo en la nevera
        </button>
      )}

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
  onOpenRecipe,
}: {
  week: PricedWeek;
  onSwap: (dayIndex: number, mealType: MealType) => void;
  onOpenRecipe: (slug: string) => void;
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
          const recipeFor = (slug: string) => RECIPES.find((r) => r.slug === slug);
          const iconFor = (slug: string) => recipeFor(slug)?.icon ?? 'arroz';
          const isToday = day.date === todayIso;
          return (
            <div key={day.date} className={`week-row${isToday ? ' is-today' : ''}`}>
              <div className="day-cell">
                <span className="day-name">{WEEKDAYS[weekdayIndex(day.date)]}</span>
                <span className="day-date">{shortDate(day.date)}</span>
              </div>
              <div className="meals">
                {day.meals.map((meal) => (
                  <div key={meal.mealType} className="meal-card">
                    <button
                      className="meal-main"
                      onClick={() => onOpenRecipe(meal.slug)}
                      type="button"
                      title={`Ver la receta de ${meal.name.toLowerCase()}`}
                    >
                      <DishTile icon={iconFor(meal.slug)} size={38} />
                      <span className="meal-text">
                        <span className="meal-name">{meal.name}</span>
                        <span className="meal-cost">
                          {formatCOP(meal.cost)}
                          <em>{recipeFor(meal.slug)?.minutes ?? 0} min</em>
                        </span>
                      </span>
                    </button>
                    <button
                      className="meal-swap"
                      onClick={() => onSwap(dayIndex, meal.mealType)}
                      type="button"
                      aria-label={`Cambiar ${MEAL_LABEL[meal.mealType].toLowerCase()}`}
                      title="Cambiar este plato"
                    >
                      <Icon name="cambiar" size={14} />
                    </button>
                  </div>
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

export function MealRow({
  name,
  icon,
  label,
  cost,
  minutes,
  onOpen,
}: {
  name: string;
  icon: string;
  label: string;
  cost: number;
  minutes?: number;
  onOpen?: () => void;
}) {
  return (
    <button className="today-meal" onClick={onOpen} type="button" aria-label={`Ver la receta de ${name}`}>
      <DishTile icon={icon} size={56} />
      <div className="today-meal-text">
        <span className="eyebrow tiny">{label}</span>
        <strong>{name}</strong>
        <span className="today-cost">
          {formatCOP(cost)}
          {minutes ? <em>{minutes} min</em> : null}
        </span>
      </div>
      <Icon name="adelante" size={16} className="today-chevron" />
    </button>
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

export function RecipeModal({
  slug,
  onClose,
  onChange,
}: {
  slug: string;
  onClose: () => void;
  onChange?: () => void;
}) {
  const recipe = RECIPES.find((item) => item.slug === slug);
  if (!recipe) return null;
  const cost = recipeCost(recipe);

  return (
    <Modal title={recipe.name} onClose={onClose}>
      <div className="recipe-modal">
        <div className="recipe-modal-head">
          <DishTile icon={recipe.icon} size={62} />
          <div className="recipe-facts">
            <span>
              <strong>{formatCOP(cost)}</strong> la porción
            </span>
            <span>
              <strong>{recipe.minutes} min</strong> de cocina
            </span>
            <span>
              <strong>{recipe.lines.length}</strong> ingredientes
            </span>
          </div>
        </div>

        <div className="recipe-modal-tags">
          {recipe.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
          {recipe.mealTypes.map((mealType) => (
            <span key={mealType} className="tag soft">
              {MEAL_LABEL[mealType]}
            </span>
          ))}
        </div>

        <div className="recipe-modal-grid">
          <div>
            <h3 className="section-label">Ingredientes</h3>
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
          </div>
          <div>
            <h3 className="section-label">Cómo se hace</h3>
            <ol className="recipe-steps">
              {recipe.steps.map((step, index) => (
                <li key={step}>
                  <span className="step-number">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="recipe-modal-foot">
          <button className="button ghost" onClick={onClose} type="button">
            Cerrar
          </button>
          {onChange && (
            <button className="button primary" onClick={onChange} type="button">
              <Icon name="cambiar" size={16} />
              Cambiar este plato
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function ShoppingMode({
  plan,
  onToggleChecked,
  onClose,
}: {
  plan: WeekPlan;
  onToggleChecked: (id: string) => void;
  onClose: () => void;
}) {
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const sections = SECTION_ORDER.map((section) => ({
    section,
    items: list.items.filter((item) => item.section === section),
  })).filter((group) => group.items.length > 0);
  const done = list.checkedCount;
  const percent = list.items.length === 0 ? 0 : Math.round((done / list.items.length) * 100);
  const left = list.items.filter((item) => !item.checked).reduce((sum, item) => sum + item.cost, 0);

  return (
    <div className="shop-mode" role="dialog" aria-modal="true" aria-label="Modo mercado">
      <header className="shop-head">
        <div>
          <span className="eyebrow tiny">Modo mercado</span>
          <strong>
            {done} de {list.items.length} productos
          </strong>
        </div>
        <button className="button ghost" onClick={onClose} type="button">
          Terminar
        </button>
      </header>
      <ProgressBar percent={percent} />
      <div className="shop-body">
        {sections.map((group) => (
          <section key={group.section}>
            <h3 className="section-label">{SECTION_LABEL[group.section]}</h3>
            <ul className="shop-items">
              {group.items.map((item) => (
                <li key={item.productId}>
                  <button
                    className={`shop-row${item.checked ? ' on' : ''}`}
                    onClick={() => onToggleChecked(item.productId)}
                    aria-pressed={item.checked}
                    type="button"
                  >
                    <span className={`shop-check${item.checked ? ' on' : ''}`}>
                      {item.checked && <Icon name="check" size={15} />}
                    </span>
                    <span className="shop-name">
                      {item.name}
                      {item.inFridge && <span className="fridge-chip">nevera</span>}
                    </span>
                    <span className="shop-qty">{formatQuantity(item.quantity, item.unit)}</span>
                    <span className="shop-price">{formatCOP(item.cost)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <footer className="shop-foot">
        <span>
          Falta por comprar
          <strong>{formatCOP(left)}</strong>
        </span>
        <button className="button primary" onClick={onClose} type="button">
          Listo
        </button>
      </footer>
    </div>
  );
}

export function FridgeDrawer({
  plan,
  onToggleFridge,
  onClose,
}: {
  plan: WeekPlan;
  onToggleFridge: (id: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const inFridge = new Set(plan.fridge);
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const needed = useMemo(() => new Set(list.items.map((item) => item.productId)), [list]);
  const needle = query.trim().toLowerCase();
  const products = PRODUCTS.filter((product) => !needle || product.name.toLowerCase().includes(needle));

  return (
    <Modal title="Lo que ya tienes en la nevera" onClose={onClose}>
      <p className="modal-sub">
        Marca lo que ya está en tu casa y la lista del mercado lo descuenta. Ahorras{' '}
        {formatCOP(list.fridgeTotal)} esta semana.
      </p>
      <div className="fridge-suggest">
        <span className="eyebrow tiny">Suele estar en la casa</span>
        <div className="chips">
          {PANTRY_SUGGESTIONS.map((id) => {
            const product = PRODUCTS_BY_ID.get(id);
            if (!product) return null;
            return (
              <button
                key={id}
                className={`chip${inFridge.has(id) ? ' on' : ''}`}
                onClick={() => onToggleFridge(id)}
                type="button"
              >
                {product.name}
              </button>
            );
          })}
        </div>
      </div>
      <input
        className="fridge-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar en la lista del mercado"
        aria-label="Buscar producto"
      />
      <ul className="fridge-list">
        {products.map((product) => {
          const on = inFridge.has(product.id);
          return (
            <li key={product.id}>
              <button
                className={`fridge-row${on ? ' on' : ''}`}
                onClick={() => onToggleFridge(product.id)}
                aria-pressed={on}
                type="button"
              >
                <span className={`check${on ? ' on' : ''}`}>{on && <Icon name="check" size={12} />}</span>
                <span className="fridge-name">
                  {product.name}
                  {!needed.has(product.id) && <em>no está en esta semana</em>}
                </span>
                <span className="fridge-section">{SECTION_LABEL[product.section]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}

export function StyleChips({ style, onChange }: { style: MenuStyle; onChange: (style: MenuStyle) => void }) {
  const options: Array<{ id: MenuStyle; label: string; hint: string }> = [
    { id: 'economico', label: 'Económico', hint: 'lo más barato primero' },
    { id: 'variado', label: 'Variado', hint: 'de todo un poco' },
    { id: 'rapido', label: 'Rápido', hint: 'platos de pocos minutos' },
  ];
  return (
    <div className="style-chips">
      {options.map((option) => (
        <button
          key={option.id}
          className={`style-chip${style === option.id ? ' on' : ''}`}
          onClick={() => onChange(option.id)}
          type="button"
          title={option.hint}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
