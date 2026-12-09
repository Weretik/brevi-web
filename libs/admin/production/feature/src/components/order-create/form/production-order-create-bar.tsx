import { Button, CircularProgress, Paper, Typography } from '@mui/material';

interface Props {
  filled: number;
  total: number;
  saving: boolean;
  /** The order already exists; only its files are left. */
  created: boolean;
  /** The КП has no sewing items. */
  noItems: boolean;
}

/** The sticky bottom bar: «Заповнено X з Y» and «Передати в цех» (locked while it works). */
export function ProductionOrderCreateBar({ filled, total, saving, created, noItems }: Props) {
  return (
    <Paper
      elevation={3}
      sx={{
        position: 'sticky',
        bottom: 0,
        zIndex: 2,
        p: 1.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Typography
        aria-live="polite"
        color={filled === total && total > 0 ? 'success.main' : undefined}
      >
        Заповнено {filled} з {total}
      </Typography>
      <Button
        type="submit"
        variant="contained"
        disabled={saving || created || noItems}
        startIcon={saving ? <CircularProgress size={16} /> : undefined}
      >
        Передати в цех
      </Button>
    </Paper>
  );
}
