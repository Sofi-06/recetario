/**
 * Contrato de la API de Recetario.
 *
 * El front solo usa estos tipos: no calcula precios ni guarda datos. Todo lo
 * que la app muestra llega ya resuelto desde el servidor.
 */
import type { MarketList, MealType, MenuStyle, PricedWeek, Product, Recipe, Unit, WeekPlan } from './types';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

/** Receta con su costo ya calculado por el servidor. */
export interface RecipeView extends Recipe {
  cost: number;
}

export interface ProductView extends Product {
  /** Foto del ingrediente, relativa a la raíz del front. */
  photo?: string;
}

export interface PantryItemView {
  productId: string;
  name: string;
  quantity: number;
  unit: Unit;
  photo?: string;
}

/** Todo lo que necesita una pantalla para pintar la semana. */
export interface WeekPayload {
  weekStart: string;
  budget: number;
  style: MenuStyle;
  isCurrentWeek: boolean;
  plan: WeekPlan;
  priced: PricedWeek;
  market: MarketList;
  /** Texto plano de la lista, listo para pegar en WhatsApp. */
  shareText: string;
  /** Recetas que se pueden poner en cada tipo de comida. */
  candidates: Record<MealType, RecipeView[]>;
}

export interface BootstrapPayload {
  user: PublicUser;
  catalog: {
    priceDate: string;
    products: ProductView[];
    recipes: RecipeView[];
  };
  week: WeekPayload;
  pantry: PantryItemView[];
  /** Ids de básicos que la app sugiere agregar a la despensa. */
  pantrySuggestions: string[];
}

export interface ApiErrorBody {
  error: string;
  message: string;
}
