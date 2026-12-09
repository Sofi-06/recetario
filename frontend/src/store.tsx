import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import {
  DEFAULT_BUDGET,
  buildMarketList,
  generateWeek,
  mondayOf,
  seedPlan,
  swapMeal as swapInPlan,
} from '@recetario/domain';
import type { MealType, WeekPlan } from '@recetario/domain';

const STORAGE_KEY = 'recetario.plan.v1';

interface Store {
  plan: WeekPlan;
  setBudget: (budget: number) => void;
  swap: (dayIndex: number, mealType: MealType, slug: string) => void;
  regenerate: () => void;
  toggleFridge: (productId: string) => void;
  toggleChecked: (productId: string) => void;
  markAllBought: () => void;
  goToWeek: (offset: number) => void;
  reset: () => void;
}

const StoreContext = createContext<Store | null>(null);

function todayWeekStart(): string {
  return mondayOf(new Date());
}

function load(): WeekPlan {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WeekPlan;
      if (parsed.days?.length === 7) return parsed;
    }
  } catch {
    // si el guardado está roto, arrancamos con la semana de ejemplo
  }
  return seedPlan(todayWeekStart(), DEFAULT_BUDGET);
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<WeekPlan>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    } catch {
      // sin espacio o sin permiso: la app sigue funcionando en memoria
    }
  }, [plan]);

  const store = useMemo<Store>(
    () => ({
      plan,
      setBudget: (budget) => setPlan((current) => ({ ...current, budget: Math.max(0, budget) })),
      swap: (dayIndex, mealType, slug) =>
        setPlan((current) => swapInPlan(current, dayIndex, mealType, slug)),
      regenerate: () =>
        setPlan((current) =>
          generateWeek({
            weekStart: current.weekStart,
            budget: current.budget,
            fridge: current.fridge,
            seed: Math.floor(Math.random() * 100000) + 1,
          }),
        ),
      toggleFridge: (productId) =>
        setPlan((current) => ({
          ...current,
          fridge: current.fridge.includes(productId)
            ? current.fridge.filter((id) => id !== productId)
            : [...current.fridge, productId],
        })),
      toggleChecked: (productId) =>
        setPlan((current) => ({
          ...current,
          checked: current.checked.includes(productId)
            ? current.checked.filter((id) => id !== productId)
            : [...current.checked, productId],
        })),
      markAllBought: () =>
        setPlan((current) => {
          const all = buildMarketList(current).items.map((item) => item.productId);
          const done = current.checked.length === all.length;
          return { ...current, checked: done ? [] : all };
        }),
      goToWeek: (offset) =>
        setPlan((current) => {
          const start = new Date(`${current.weekStart}T12:00:00`);
          start.setDate(start.getDate() + offset * 7);
          const weekStart = start.toISOString().slice(0, 10);
          return { ...seedPlan(weekStart, current.budget, current.fridge), checked: [] };
        }),
      reset: () => setPlan(seedPlan(todayWeekStart(), DEFAULT_BUDGET)),
    }),
    [plan],
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore necesita estar dentro de StoreProvider');
  return store;
}
