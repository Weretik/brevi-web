import { KeepinCrmImportButton } from '@admin/shared/ui';
import { Paper, Stack, Typography } from '@mui/material';

interface Props {
  /** «Редагувати» on `deals`: the import button is shown. */
  canImport: boolean;
  pending: boolean;
  onImport: () => void;
}

/** «Угоди» before the first import: where deals come from and how to load them. */
export function DealsEmpty({ canImport, pending, onImport }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack sx={{ gap: 1.5, alignItems: 'flex-start', maxWidth: 560 }}>
        <Typography variant="h5" component="h2">
          Угод ще немає
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Угоди переносяться з KeepinCRM разом зі стадіями, сумами й товарами. В Brevi їх не
          редагують.{' '}
          {canImport
            ? 'Кнопка нижче завантажить усі угоди, а повторне натискання оновить змінені.'
            : 'Завантажити їх може той, кому дозволено «Оновлювати угоди з KeepinCRM».'}
        </Typography>
        {canImport && (
          <KeepinCrmImportButton variant="contained" pending={pending} onImport={onImport} />
        )}
      </Stack>
    </Paper>
  );
}
