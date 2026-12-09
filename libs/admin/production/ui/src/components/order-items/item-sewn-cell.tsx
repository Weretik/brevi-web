import { Typography } from '@mui/material';

interface Props {
  /** Null while loading or when the person cannot read the work of the item. */
  progress: { sewn: number; cut: number; quantity: number } | null;
}

/** «Пошито» of an item row: sewn of the quantity, and cut under it. */
export function ItemSewnCell({ progress }: Props) {
  if (!progress)
    return (
      <Typography variant="body2" color="text.secondary" component="span">
        —
      </Typography>
    );
  const done = progress.sewn >= progress.quantity;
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
    </>
  );
}
