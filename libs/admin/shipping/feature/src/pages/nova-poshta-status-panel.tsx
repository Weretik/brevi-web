import { formatMoment, shippingProblems } from '@admin/shipping/model';
import { Alert, Paper, Stack, Typography } from '@mui/material';

import type { ShippingStatus } from '@admin/shipping/model';

/**
 * The Nova Poshta connection (SHP-001 R-09): only problems as alerts, each with its reason (Admin UI rule), and
 * the plain numbers of the last status run.
 */
export function NovaPoshtaStatusPanel({ status }: { status: ShippingStatus }) {
  const problems = shippingProblems(status);
  return (
    <Stack sx={{ gap: 2 }}>
      {problems.map((problem) => (
        <Alert key={problem} severity="warning">
          {problem}
        </Alert>
      ))}
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack sx={{ gap: 0.5 }}>
          <Typography variant="body2">
            Відстежується ТТН: {status.tracked} з {status.total}. Отримані, повернуті й видалені
            більше не перевіряються.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {status.lastRunAt
              ? `Останнє оновлення ${formatMoment(status.lastRunAt)}: перевірено ${status.lastChecked}, змінилось ${status.lastChanged}.`
              : 'Статуси ще не оновлювалися.'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Статуси оновлює фонова задача «Статуси Нової пошти» раз на годину; її вмикають у «Фонові
            задачі».
          </Typography>
        </Stack>
      </Paper>
    </Stack>
  );
}
