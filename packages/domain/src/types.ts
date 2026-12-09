export type MealType = 'desayuno' | 'almuerzo' | 'cena';

export const MEAL_TYPES: MealType[] = ['desayuno', 'almuerzo', 'cena'];

export const MEAL_LABEL: Record<MealType, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
};

/** Cómo se arma el menú cuando se genera. */
export type MenuStyle = 'economico' | 'variado' | 'rapido';

export const MENU_STYLES: MenuStyle[] = ['economico', 'variado', 'rapido'];

export const MENU_STYLE_LABEL: Record<MenuStyle, string> = {
  economico: 'Económico',
  variado: 'Variado',
  rapido: 'Rápido',
};

export type Section = 'verduras' | 'despensa' | 'proteinas' | 'lacteos';

export const SECTION_LABEL: Record<Section, string> = {
  verduras: 'Verduras y frutas',
  despensa: 'Granos y despensa',
  proteinas: 'Proteínas',
  lacteos: 'Lácteos y pan',
};

export const SECTION_ORDER: Section[] = ['verduras', 'despensa', 'proteinas', 'lacteos'];

/** Unidad base en la que se compra y se mide un producto. */
export type Unit = 'g' | 'ml' | 'u' | 'porcion';

export interface Product {
  id: string;
  name: string;
  section: Section;
  unit: Unit;
  /** Precio en pesos por unidad base (por gramo, por mililitro o por unidad). */
  pricePerUnit: number;
}

export interface RecipeLine {
  productId: string;
  /** Cantidad en la unidad base del producto. */
  quantity: number;
}

export interface Recipe {
  slug: string;
  name: string;
  mealTypes: MealType[];
  tags: string[];
  /** Ilustración de la ficha (se usa cuando no hay foto). */
  icon: string;
  /** Tiempo aproximado de preparación, en minutos. */
  minutes: number;
  /** Pasos cortos para cocinarlo. */
  steps: string[];
  /** Una linea para la ficha de la receta. */
  description: string;
  /** Foto del plato, relativa a la raiz del front. */
  photo: string;
  /** Porciones que rinde la receta. */
  porciones: number;
  lines: RecipeLine[];
}

export interface PlannedMeal {
  mealType: MealType;
  slug: string;
}

export interface DayPlan {
  /** Fecha ISO corta: 2026-12-07 */
  date: string;
  meals: PlannedMeal[];
}

export interface WeekPlan {
  weekStart: string;
  budget: number;
  days: DayPlan[];
  /** Productos que ya tiene en la nevera o la despensa. */
  fridge: string[];
  /** Productos ya marcados como comprados. */
  checked: string[];
}

export interface PricedMeal extends PlannedMeal {
  name: string;
  cost: number;
}

export interface PricedDay {
  date: string;
  meals: PricedMeal[];
  total: number;
}

export interface PricedWeek {
  weekStart: string;
  budget: number;
  days: PricedDay[];
  total: number;
  remaining: number;
  percent: number;
  mealCount: number;
  recipeCount: number;
  averagePerMeal: number;
}

export interface MarketItem {
  productId: string;
  name: string;
  section: Section;
  unit: Unit;
  quantity: number;
  cost: number;
  checked: boolean;
  inFridge: boolean;
}

export interface MarketList {
  items: MarketItem[];
  total: number;
  /** Lo que falta comprar después de descontar lo que ya tiene en la nevera. */
  toBuy: number;
  fridgeCount: number;
  fridgeTotal: number;
  checkedCount: number;
}
