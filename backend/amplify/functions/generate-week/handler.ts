/**
 * Resolver de la consulta generateWeekPlan.
 * Usa la misma lógica de dominio que el front (paquete @recetario/domain),
 * importada por ruta relativa para que el empaquetado del backend la incluya.
 */
import { generateWeek as buildWeek, priceWeek } from '../../../../packages/domain/src/index';

interface GenerateEvent {
  arguments: {
    weekStart: string;
    budget: number;
    seed?: number | null;
  };
}

export const handler = async (event: GenerateEvent) => {
  const { weekStart, budget, seed } = event.arguments;

  if (!weekStart || !/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) {
    throw new Error('weekStart debe venir como YYYY-MM-DD');
  }
  if (!budget || budget < 20000) {
    throw new Error('El presupuesto semanal debe ser de al menos 20.000 pesos');
  }

  const plan = buildWeek({
    weekStart,
    budget,
    seed: seed ?? 1,
  });
  const priced = priceWeek(plan);

  return {
    weekStart: plan.weekStart,
    budget: plan.budget,
    total: priced.total,
    days: priced.days.map((day) => ({
      date: day.date,
      total: day.total,
      meals: day.meals.map((meal) => ({
        mealType: meal.mealType,
        recipeSlug: meal.slug,
        name: meal.name,
        cost: meal.cost,
      })),
    })),
  };
};
