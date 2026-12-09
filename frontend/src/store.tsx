import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import type {
  BootstrapPayload,
  PantryItemView,
  ProductView,
  RecipeView,
  WeekPayload,
} from '@recetario/domain/api';
import type { MarketList, MealType, MenuStyle, PricedWeek, WeekPlan } from '@recetario/domain/types';

import { api } from './api';
import type { WeekPatch } from './api';

interface Store {
  plan: WeekPlan;
  priced: PricedWeek;
  market: MarketList;
  week: WeekPayload;
  recipes: RecipeView[];
  recipesBySlug: Map<string, RecipeView>;
  products: ProductView[];
  productsById: Map<string, ProductView>;
  candidates: Record<MealType, RecipeView[]>;
  pantry: PantryItemView[];
  pantrySuggestions: string[];
  shareText: string;
  style: MenuStyle;
  isCurrentWeek: boolean;
  canUndo: boolean;
  busy: boolean;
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
  undo: () => void;
}

const StoreContext = createContext<Store | null>(null);

function shiftWeek(weekStart: string, offset: number): string {
  const date = new Date(`${weekStart}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset * 7);
  return date.toISOString().slice(0, 10);
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : 'Algo salió mal. Intenta otra vez.';
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [boot, setBoot] = useState<BootstrapPayload | null>(null);
  const [week, setWeek] = useState<WeekPayload | null>(null);
  const [pantry, setPantry] = useState<PantryItemView[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .bootstrap()
      .then((data) => {
        if (!alive) return;
        setBoot(data);
        setWeek(data.week);
        setPantry(data.pantry);
      })
      .catch((problem: unknown) => {
        if (alive) setError(message(problem));
      });
    return () => {
      alive = false;
    };
  }, []);

  const run = useCallback(async (action: () => Promise<{ week: WeekPayload }>, undoable = true) => {
    setBusy(true);
    try {
      const result = await action();
      setWeek(result.week);
      if (undoable) setCanUndo(true);
      setError(null);
    } catch (problem) {
      setError(message(problem));
    } finally {
      setBusy(false);
    }
  }, []);

  const patchWeek = useCallback(
    (body: WeekPatch) => {
      if (!week) return;
      void run(() => api.patchWeek({ weekStart: week.weekStart, ...body }));
    },
    [run, week],
  );

  const store = useMemo<Store | null>(() => {
    if (!boot || !week) return null;
    const recipesBySlug = new Map(boot.catalog.recipes.map((recipe) => [recipe.slug, recipe]));
    const productsById = new Map(boot.catalog.products.map((product) => [product.id, product]));

    return {
      plan: week.plan,
      priced: week.priced,
      market: week.market,
      week,
      recipes: boot.catalog.recipes,
      recipesBySlug,
      products: boot.catalog.products,
      productsById,
      candidates: week.candidates,
      pantry,
      pantrySuggestions: boot.pantrySuggestions,
      shareText: week.shareText,
      style: week.style,
      isCurrentWeek: week.isCurrentWeek,
      canUndo,
      busy,
      setBudget: (budget) => patchWeek({ budget: Math.max(0, Math.round(budget)) }),
      swap: (dayIndex, mealType, slug) => patchWeek({ swap: { dayIndex, mealType, slug } }),
      regenerate: (style) => patchWeek({ generate: true, style }),
      toggleFridge: (productId) => {
        const inPantry = pantry.some((item) => item.productId === productId);
        setBusy(true);
        (inPantry ? api.removePantry(productId) : api.addPantry(productId))
          .then((result) => {
            setPantry(result.pantry);
            setWeek(result.week);
            setError(null);
          })
          .catch((problem: unknown) => setError(message(problem)))
          .finally(() => setBusy(false));
      },
      toggleChecked: (productId) => {
        const checked = week.plan.checked.includes(productId)
          ? week.plan.checked.filter((id) => id !== productId)
          : [...week.plan.checked, productId];
        patchWeek({ checked });
      },
      markAllBought: () => patchWeek({ markAll: true }),
      goToWeek: (offset) => {
        const target = shiftWeek(week.weekStart, offset);
        void run(() => api.switchWeek(target), false);
      },
      goToToday: () => {
        void run(() => api.switchWeek(boot.week.weekStart), false);
      },
      setStyle: (style) => patchWeek({ style }),
      reset: () => patchWeek({ reset: true }),
      undo: () => patchWeek({ undo: true }),
    };
  }, [boot, week, pantry, canUndo, busy, patchWeek, run]);

  if (error && !store) {
    return (
      <div className="boot boot-error">
        <img className="boot-brand-symbol" src="/brand/menu-symbol.png" alt="" width={48} height={48} />
        <p>{error}</p>
        <button className="button primary" type="button" onClick={() => window.location.reload()}>
          Reintentar
        </button>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="boot">
        <img className="boot-brand-symbol" src="/brand/menu-symbol.png" alt="" width={48} height={48} />
        Cargando MenU…
      </div>
    );
  }

  return (
    <StoreContext.Provider value={store}>
      {children}
      {error && <div className="toast">{error}</div>}
    </StoreContext.Provider>
  );
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore necesita estar dentro de StoreProvider');
  return store;
}
