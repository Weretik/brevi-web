import { Button, Stack } from '@mui/material';

import type { TaskSummary } from '@admin/tasks/model';

interface Props {
  task: TaskSummary;
  busy: boolean;
  /** Without them the person cannot change tasks here. */
  onEdit?: (id: number) => void;
  onMove?: (id: number) => void;
  /** Without it the person cannot close tasks. */
  onComplete?: (task: TaskSummary) => void;
}

/** «Редагувати», «Перенести» and «Виконано» of an open task on a card (правка 74); a done task has none. */
export function TaskRowActions({ task, busy, onEdit, onMove, onComplete }: Props) {
  if (task.status === 'Done') return null;
  const about = `${task.number} ${task.title}`;
  return (
    <Stack
      direction="row"
      // The row itself opens the task.
      onClick={(event) => event.stopPropagation()}
      sx={{ alignItems: 'center', height: '100%', gap: 0.5, '& > button': { minWidth: 0, px: 1 } }}
    >
      {onEdit && (
        <Button
          size="small"
          disabled={busy}
          onClick={() => onEdit(task.id)}
          aria-label={`Редагувати: ${about}`}
        >
          Редагувати
        </Button>
      )}
      {onMove && (
        <Button
          size="small"
          disabled={busy}
          onClick={() => onMove(task.id)}
          aria-label={`Перенести: ${about}`}
        >
          Перенести
        </Button>
      )}
      {onComplete && (
        <Button
          size="small"
          color="success"
          disabled={busy}
          onClick={() => onComplete(task)}
          aria-label={`Виконано: ${about}`}
        >
          Виконано
        </Button>
      )}
    </Stack>
  );
}
