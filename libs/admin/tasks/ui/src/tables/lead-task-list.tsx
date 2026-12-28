import { formatTaskDue } from '@admin/tasks/model';
import { Box, Link, Stack, Typography } from '@mui/material';

import { TaskStatePill } from '../components/status/task-state-pill';

import type { TaskSummary } from '@admin/tasks/model';
import type { ReactNode } from 'react';

interface Props {
  tasks: readonly TaskSummary[];
  now: Date;
  onOpen: (id: number) => void;
  actions: (task: TaskSummary) => ReactNode;
}

/** The tasks of a lead inside its narrow card: title, state, due time, manager and the row's buttons. */
export function LeadTaskList({ tasks, now, onOpen, actions }: Props) {
  return (
    <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {tasks.map((task) => (
        <Box
          component="li"
          key={task.id}
          sx={{ py: 1, borderTop: 1, borderColor: 'divider', '&:first-of-type': { borderTop: 0 } }}
        >
          <Stack direction="row" sx={{ gap: 1, justifyContent: 'space-between' }}>
            <Link
              component="button"
              type="button"
              variant="body2"
              color="inherit"
              onClick={() => onOpen(task.id)}
              sx={{ fontWeight: 600, textAlign: 'left', overflowWrap: 'anywhere' }}
            >
              {task.title}
            </Link>
            <Box sx={{ flex: 'none' }}>
              <TaskStatePill task={task} />
            </Box>
          </Stack>
          <Typography variant="caption" color={task.isOverdue ? 'error.main' : 'text.secondary'}>
            {formatTaskDue(task.dueAt, now, task.isOverdue)} · {task.assignee.name}
          </Typography>
          {actions(task)}
        </Box>
      ))}
    </Box>
  );
}
