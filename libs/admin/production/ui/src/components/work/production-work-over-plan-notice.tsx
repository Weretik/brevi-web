import { overPlanPiecesText, overPlanReasonText } from '@admin/production/model';
import { Alert } from '@mui/material';

import type { WorkOverPlan } from '@admin/production/model';

/** «Понад завдання: пошито 2 шт.» with the reason, in red; nothing while the work stays within the task. */
export function ProductionWorkOverPlanNotice({ work }: { work: WorkOverPlan }) {
  const pieces = overPlanPiecesText(work);
  if (!pieces) return null;
  return (
    <Alert severity="error">
      <strong>Понад завдання: {pieces}</strong> {overPlanReasonText(work)}.
    </Alert>
  );
}
