import { KeepinCrmImportButton } from '@admin/shared/ui';
import { Paper, Stack, Typography } from '@mui/material';

interface Props {
  /** «Редагувати» on `deals`: the import button is shown. */
  canImport: boolean;
  pending: boolean;
  onImport: () => void;
}

/** «Угоди» with no deal yet: how to make one or bring them from KeepinCRM. */
export function DealsEmpty({ canImport, pending, onImport }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack sx={{ gap: 1.5, alignItems: 'flex-start', maxWidth: 560 }}>
        <Typography variant="h5" component="h2">
          Угод ще немає
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Створіть угоду кнопкою «Нова угода» або перенесіть угоди з KeepinCRM разом з етапами,
          сумами й товарами.{' '}
          {canImport
            ? 'Кнопка нижче завантажить усі угоди, а повторне натискання оновить змінені (крім змінених у Brevi).'
            : 'Перенести їх може той, кому дозволено «Змінювати угоди і оновлювати їх з KeepinCRM».'}
        </Typography>
        {canImport && (
          <KeepinCrmImportButton variant="contained" pending={pending} onImport={onImport} />
        )}
      </Stack>
    </Paper>
  );
}
