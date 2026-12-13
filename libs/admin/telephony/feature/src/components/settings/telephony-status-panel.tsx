import { historyProgress, telephonyProblems } from '@admin/telephony/model';
import { Alert, Stack } from '@mui/material';

import type { TelephonyStatus } from '@admin/telephony/model';

/** Only the problems of the Binotel connection, each with its reason (Admin UI rule), and the history progress. */
export function TelephonyStatusPanel({ status }: { status: TelephonyStatus }) {
  const problems = telephonyProblems(status);
  const progress = historyProgress(status);
  if (problems.length === 0 && !progress) return null;
  return (
    <Stack sx={{ gap: 1, mb: 2 }}>
      {problems.map((problem) => (
        <Alert key={problem} severity="warning">
          {problem}
        </Alert>
      ))}
      {progress && <Alert severity="info">{progress}</Alert>}
    </Stack>
  );
}
