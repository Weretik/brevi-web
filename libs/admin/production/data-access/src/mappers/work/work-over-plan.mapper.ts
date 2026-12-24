import { noWorkOverPlan } from '@admin/production/model';

import { integer, list, nonEmptyText } from '../../validators/production-response';

import type { WorkOverPlan } from '@admin/production/model';

/** Work beyond the task of an item; an API older than PRD-D82 sends none of it. */
export function mapWorkOverPlan(row: Record<string, unknown>): WorkOverPlan {
  if (row['overPlanSewn'] === undefined) return noWorkOverPlan;
  return {
    overPlanSewn: integer(row['overPlanSewn'], 'пошито понад завдання'),
    overPlanCut: integer(row['overPlanCut'], 'покроєно понад завдання'),
    overPlanReasons: list(row['overPlanReasons'], 'причини').map((x) => nonEmptyText(x, 'причина')),
  };
}
