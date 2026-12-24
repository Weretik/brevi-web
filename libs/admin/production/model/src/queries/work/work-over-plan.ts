/** Pieces of an item made beyond the task, sewing and cutting apart, and why (an old excess has no reason). */
export interface WorkOverPlan {
  overPlanSewn: number;
  overPlanCut: number;
  overPlanReasons: string[];
}

export const noWorkOverPlan: WorkOverPlan = {
  overPlanSewn: 0,
  overPlanCut: 0,
  overPlanReasons: [],
};

/** «пошито 2 шт. · покроєно 1 шт.»; null when nothing was made beyond the task. */
export function overPlanPiecesText({ overPlanSewn, overPlanCut }: WorkOverPlan): string | null {
  const parts = [
    overPlanSewn > 0 ? `пошито ${overPlanSewn} шт.` : null,
    overPlanCut > 0 ? `покроєно ${overPlanCut} шт.` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}

/** «Причина: Запас, Зразок». */
export const overPlanReasonText = ({ overPlanReasons }: WorkOverPlan) =>
  overPlanReasons.length ? `Причина: ${overPlanReasons.join(', ')}` : 'Причину не вказано';

/** What an order has beyond its task over every item. */
export const orderOverPlan = (items: readonly WorkOverPlan[]): WorkOverPlan => ({
  overPlanSewn: items.reduce((sum, item) => sum + item.overPlanSewn, 0),
  overPlanCut: items.reduce((sum, item) => sum + item.overPlanCut, 0),
  overPlanReasons: [...new Set(items.flatMap((item) => item.overPlanReasons))],
});
