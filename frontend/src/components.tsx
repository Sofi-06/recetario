import { SECTION_LABEL, SECTION_ORDER, buildMarketList, formatCOP, formatQuantity, priceWeek } from '@recetario/domain';
import type { WeekPlan } from '@recetario/domain';

import { shortDate } from './dates';

/** Texto plano de la lista, para pegarla en WhatsApp. */
export function shareText(plan: WeekPlan): string {
  const list = buildMarketList(plan);
  const week = priceWeek(plan);
  const lineas = SECTION_ORDER.flatMap((section) => {
    const items = list.items.filter((item) => item.section === section);
    if (items.length === 0) return [];
    return [
      SECTION_LABEL[section].toUpperCase(),
      ...items.map(
        (item) => `- ${item.name} · ${formatQuantity(item.quantity, item.unit)} · ${formatCOP(item.cost)}`,
      ),
      '',
    ];
  });
  return [
    'Lista del mercado · Recetario',
    `Semana del ${shortDate(plan.weekStart)} · ${week.mealCount} comidas`,
    '',
    ...lineas,
    `Total: ${formatCOP(list.total)}`,
    `Presupuesto: ${formatCOP(week.budget)} · restan ${formatCOP(Math.max(0, week.remaining))}`,
  ].join('\n');
}
