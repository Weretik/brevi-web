import { formatKyivDateTime } from '@admin/scheduling/model';
import { Box, Button, Typography } from '@mui/material';

import type { ScheduledTask } from '@admin/scheduling/model';

/** The result of the last run: «Помилка» (red) with «Детальніше», «Успішно» (green) or nothing yet. */
export function taskStatus(task: ScheduledTask): {
  label: string;
  tone: 'error' | 'success' | 'info' | 'neutral';
  at: string | null;
} {
  if (task.isRunning) return { label: 'Виконується', tone: 'info', at: task.runningSince };
  if (task.lastRunFailed) return { label: 'Помилка', tone: 'error', at: task.lastFailureAt };
  if (task.lastSuccessAt) return { label: 'Успішно', tone: 'success', at: task.lastSuccessAt };
  return { label: 'Ще не було', tone: 'neutral', at: null };
}

const colors = {
  error: 'error.main',
  success: 'success.main',
  info: 'info.main',
  neutral: 'text.secondary',
} as const;

export function TaskStatusCell({
  task,
  onDetails,
}: {
  task: ScheduledTask;
  onDetails: (task: ScheduledTask) => void;
}) {
  const status = taskStatus(task);
  return (
    <Box sx={{ py: 1, lineHeight: 1.3 }}>
      <Typography variant="body2" sx={{ fontWeight: 600, color: colors[status.tone] }}>
        {status.label}
      </Typography>
      {status.at && (
        <Typography variant="caption" color="text.secondary" className="reference-mono">
          {formatKyivDateTime(status.at)}
        </Typography>
      )}
      {status.tone === 'error' && (
        <Box>
          <Button size="small" sx={{ px: 0, minWidth: 0 }} onClick={() => onDetails(task)}>
            Детальніше
          </Button>
        </Box>
      )}
    </Box>
  );
}
