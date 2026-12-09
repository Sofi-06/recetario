import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import {
  DEFAULT_BUDGET,
  DEFAULT_FRIDGE,
  addDays,
  buildMarketList,
  generateWeek,
  mondayOf,
  seedPlan,
  swapMeal as swapInPlan,
} from '@recetario/domain';
import type { MealType, MenuStyle, WeekPlan } from '@recetario/domain';

interface Persisted {
  weeks: Record<string, WeekPlan>;
  current: string;
  style: MenuStyle;
}

interface Store {
  plan: WeekPlan;
  style: MenuStyle;
  isCurrentWeek: boolean;
  setBudget: (budget: number) => void;
  swap: (dayIndex: number, mealType: MealType, slug: string) => void;
  regenerate: (style?: MenuStyle) => void;
  toggleFridge: (productId: string) => void;
  toggleChecked: (productId: string) => void;
  markAllBought: () => void;
  goToWeek: (offset: number) => void;
  goToToday: () => void;
  setStyle: (style: MenuStyle) => void;
  reset: () => void;
  canUndo: boolean;
  undo: () => void;
}

const StoreContext = createContext<Store | null>(null);

function storageKey(userId: string) {
  return `recetario.plan.v2:${userId}`;
}

function todayWeekStart(): string {
  return mondayOf(new Date());
}

function load(userId: string): Persisted {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (raw) {
      const parsed = JSON.parse(raw) as Persisted;
      if (parsed?.current && parsed.weeks?.[parsed.current]?.days?.length === 7) {
        return { ...parsed, style: parsed.style ?? 'variado' };
      }
    }
  } catch {
    // si el guardado está roto, arrancamos con la semana de ejemplo
  }
  const current = todayWeekStart();
  return {
    current,
    style: 'variado',
    weeks: { [current]: seedPlan(current, DEFAULT_BUDGET, DEFAULT_FRIDGE) },
  };
}

export function StoreProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [state, setState] = useState<Persisted>(() => load(userId));
  const history = useRef<Persisted[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(userId), JSON.stringify(state));
    } catch {
      // sin espacio o sin permiso: la app sigue funcionando en memoria
    }
  }, [state, userId]);

  const commit = useCallback((updater: (current: Persisted) => Persisted) => {
    setState((previous) => {
      history.current = [...history.current.slice(-9), previous];
      return updater(previous);
    });
  }, []);

  const updateWeek = useCallback(
    (updater: (plan: WeekPlan) => WeekPlan) => {
      commit((previous) => {
        const plan = previous.weeks[previous.current];
        return { ...previous, weeks: { ...previous.weeks, [previous.current]: updater(plan) } };
      });
    },
    [commit],
  );

  const plan = state.weeks[state.current];

  const store = useMemo<Store>(
    () => ({
      plan,
      style: state.style,
      isCurrentWeek: state.current === todayWeekStart(),
      setBudget: (budget) => updateWeek((current) => ({ ...current, budget: Math.max(0, budget) })),
      swap: (dayIndex, mealType, slug) =>
        updateWeek((current) => swapInPlan(current, dayIndex, mealType, slug)),
      regenerate: (style) =>
        commit((previous) => {
          const nextStyle = style ?? previous.style;
          const base = previous.weeks[previous.current];
          const generated = generateWeek({
            weekStart: base.weekStart,
            budget: base.budget,
            fridge: base.fridge,
            style: nextStyle,
            seed: Math.floor(Math.random() * 100000) + 1,
          });
          return {
            ...previous,
            style: nextStyle,
            weeks: { ...previous.weeks, [previous.current]: { ...generated, checked: [] } },
          };
        }),
      toggleFridge: (productId) =>
        updateWeek((current) => ({
          ...current,
          fridge: current.fridge.includes(productId)
            ? current.fridge.filter((id) => id !== productId)
            : [...current.fridge, productId],
        })),
      toggleChecked: (productId) =>
        updateWeek((current) => ({
          ...current,
          checked: current.checked.includes(productId)
            ? current.checked.filter((id) => id !== productId)
            : [...current.checked, productId],
        })),
      markAllBought: () =>
        updateWeek((current) => {
          const all = buildMarketList(current)
            .items.filter((item) => !item.inFridge)
            .map((item) => item.productId);
          const done = current.checked.length === all.length;
          return { ...current, checked: done ? [] : all };
        }),
      goToWeek: (offset) =>
        commit((previous) => {
          const weekStart = addDays(previous.current, offset * 7);
          const existing = previous.weeks[weekStart];
          return {
            ...previous,
            current: weekStart,
            weeks: {
              ...previous.weeks,
              [weekStart]:
                existing ??
                seedPlan(weekStart, previous.weeks[previous.current].budget, previous.weeks[previous.current].fridge),
            },
          };
        }),
      goToToday: () =>
        commit((previous) => {
          const weekStart = todayWeekStart();
          const existing = previous.weeks[weekStart];
          return {
            ...previous,
            current: weekStart,
            weeks: {
              ...previous.weeks,
              [weekStart]:
                existing ??
                seedPlan(weekStart, previous.weeks[previous.current].budget, previous.weeks[previous.current].fridge),
            },
          };
        }),
      setStyle: (style) => setState((previous) => ({ ...previous, style })),
      reset: () =>
        commit((previous) => {
          const weekStart = previous.current;
          return {
            ...previous,
            weeks: { ...previous.weeks, [weekStart]: seedPlan(weekStart, DEFAULT_BUDGET, DEFAULT_FRIDGE) },
          };
        }),
      canUndo: history.current.length > 0,
      undo: () =>
        setState(() => {
          const last = history.current[history.current.length - 1];
          history.current = history.current.slice(0, -1);
          return last;
        }),
    }),
    [plan, state.style, state.current, commit, updateWeek],
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore necesita estar dentro de StoreProvider');
  return store;
}
