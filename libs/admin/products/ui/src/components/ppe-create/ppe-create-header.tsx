import { Button, CircularProgress, Stack, Typography } from '@mui/material';

interface Props {
  /** The PPE tab of «Товари»; «Скасувати» leads there. */
  listHref: string;
  canSubmit: boolean;
  saving: boolean;
}

/** Header of «Новий ЗІЗ»; «Створити ЗІЗ» submits the surrounding form. */
export function PpeCreateHeader({ listHref, canSubmit, saving }: Props) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      sx={{ gap: 2, justifyContent: 'space-between', alignItems: { md: 'flex-end' } }}
    >
      <Stack sx={{ gap: 1, minWidth: 0 }}>
        <Typography variant="h1">Новий ЗІЗ</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Перепродаж: ціна рахується від ціни постачальника і правила націнки
        </Typography>
      </Stack>
      <Stack direction="row" sx={{ gap: 1, flexShrink: 0 }}>
        <Button variant="outlined" href={listHref} disabled={saving}>
          Скасувати
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={!canSubmit || saving}
          aria-busy={saving}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          Створити ЗІЗ
        </Button>
      </Stack>
    </Stack>
  );
}
