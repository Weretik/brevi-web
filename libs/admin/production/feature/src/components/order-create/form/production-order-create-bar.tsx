import { Button, CircularProgress, Paper, Typography } from '@mui/material';

interface Props {
  filled: number;
  total: number;
  saving: boolean;
  /** Nothing is added to the task yet. */
  noItems: boolean;
}

/** The sticky bottom bar: «Заповнено X з Y» and «Попередній перегляд» (the task is sent from the preview). */
export function ProductionOrderCreateBar({ filled, total, saving, noItems }: Props) {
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
      <Typography aria-live="polite">
        Заповнено {filled} з {total}
      </Typography>
      <Button
        type="submit"
        variant="contained"
        disabled={saving || noItems}
        startIcon={saving ? <CircularProgress size={16} /> : undefined}
      >
        Попередній перегляд
      </Button>
    </Paper>
  );
}
