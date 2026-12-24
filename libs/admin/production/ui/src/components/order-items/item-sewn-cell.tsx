import { overPlanPiecesText, overPlanReasonText } from '@admin/production/model';
import { Typography } from '@mui/material';

import type { WorkOverPlan } from '@admin/production/model';

interface Props {
  /** Null while loading or when the person cannot read the work of the item. */
  progress: ({ sewn: number; cut: number; quantity: number } & WorkOverPlan) | null;
}

/** «Пошито» of an item row: sewn of the quantity, cut under it, and in red what was made beyond the task. */
export function ItemSewnCell({ progress }: Props) {
  if (!progress)
    return (
      <Typography variant="body2" color="text.secondary" component="span">
        —
      </Typography>
    );
  const done = progress.sewn >= progress.quantity;
  const over = overPlanPiecesText(progress);
  return (
    <>
      <Typography
        variant="body2"
        component="div"
        sx={{ color: done ? 'success.main' : undefined, fontWeight: 600 }}
      >
        {progress.sewn} / {progress.quantity}
      </Typography>
      <Typography variant="caption" color="text.secondary" component="div">
        крій {progress.cut} / {progress.quantity}
      </Typography>
      {over && (
        <Typography
          variant="caption"
          component="div"
          title={overPlanReasonText(progress)}
          sx={{ color: 'error.main', fontWeight: 600, whiteSpace: 'normal' }}
        >
          понад завдання: {over}
        </Typography>
      )}
    </>
  );
}
