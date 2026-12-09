import { fabricDeviation, formatMeters } from '@admin/production/model';
import { Typography } from '@mui/material';

interface Props {
  plan: number | null;
  /** Metres issued to the item; null while loading or when the person cannot read the stock. */
  fact: number | null;
}

/** «Тканина план/факт» of an item row; red with the overrun when the fact is above the plan. */
export function ItemFabricCell({ plan, fact }: Props) {
  const { difference, over } = fabricDeviation(plan, fact);
  return (
    <>
      <Typography
        variant="body2"
        component="div"
        sx={{ color: over ? 'error.main' : undefined, fontWeight: over ? 600 : undefined }}
      >
        {formatMeters(plan)} / {fact === null ? '—' : formatMeters(fact)}
      </Typography>
      {over && difference !== null && (
        <Typography variant="caption" color="error" component="div">
          перевитрата {formatMeters(difference)}
        </Typography>
      )}
    </>
  );
}
