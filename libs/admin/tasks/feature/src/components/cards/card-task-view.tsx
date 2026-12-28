import { formatTaskDue, taskStatusLabels } from '@admin/tasks/model';
import { Alert, Stack, Typography } from '@mui/material';

import type { TaskDetail } from '@admin/tasks/model';

/** A task of a card the person may not change: what, when, who, and who gave it. */
export function CardTaskView({ task }: { task: TaskDetail }) {
  return (
    <Stack sx={{ gap: 1 }}>
      <Typography sx={{ fontWeight: 700 }}>{task.title}</Typography>
      <Typography variant="body2">
        {taskStatusLabels[task.status]} · {formatTaskDue(task.dueAt, new Date(), task.isOverdue)} ·{' '}
        {task.assignee.name}
      </Typography>
      {task.description && (
        <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
          {task.description}
        </Typography>
      )}
      <Alert severity="info">
        Це завдання поставив {task.author.name}. Змінити його можна в «Завдання менеджерам».
      </Alert>
    </Stack>
  );
}
