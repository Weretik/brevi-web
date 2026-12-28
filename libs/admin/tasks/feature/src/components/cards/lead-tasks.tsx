import { useListTasksQuery } from '@admin/tasks/data-access';
import { LeadTaskList, TaskRowActions } from '@admin/tasks/ui';
import AddTaskOutlinedIcon from '@mui/icons-material/AddTaskOutlined';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import { CardTaskDialog } from './card-task-dialog';
import { useCardTask } from '../../hooks/editor/use-card-task';
import { useCompleteTask } from '../../hooks/editor/use-complete-task';

import type { CardTaskAccess, CardTaskSubject } from '@admin/tasks/model';

const pageSize = 50;

interface Props {
  leadId: number;
  company: string;
  ownerUserId: number | null;
  access: CardTaskAccess;
}

/**
 * «Завдання» of the lead card (правка 74): «Поставити завдання» without a call first, and the lead's tasks
 * with «Редагувати», «Перенести» and «Виконано», the same tasks as on «Мій день» and «Усі завдання».
 */
export function LeadTasks({ leadId, company, ownerUserId, access }: Props) {
  const navigate = useNavigate();
  const subject: CardTaskSubject = { kind: 'lead', id: leadId, name: company, ownerUserId };
  const editor = useCardTask(subject, access);
  const done = useCompleteTask();
  const list = useListTasksQuery(
    { search: '', filter: 'All', assigneeUserId: null, page: 1, pageSize, leadId },
    { skip: !access.canSee },
  );
  const canChange = access.canAdd || access.canManage;
  const tasks = list.data?.items ?? [];
  const hidden = (list.data?.total ?? 0) - tasks.length;

  return (
    <Box component="section" aria-labelledby="lead-tasks">
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}
      >
        <Typography id="lead-tasks" variant="subtitle2" component="h3" color="text.secondary">
          Завдання
        </Typography>
        {(access.canGive || access.canAdd) && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<AddTaskOutlinedIcon />}
            onClick={editor.create}
          >
            Поставити завдання
          </Button>
        )}
      </Stack>
      {(list.isError || done.error) && (
        <Alert severity="error" sx={{ mb: 1 }}>
          {done.error ?? 'Не вдалося завантажити завдання ліда.'}
        </Alert>
      )}
      {list.data && tasks.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Завдань ще немає.
        </Typography>
      )}
      <LeadTaskList
        tasks={tasks}
        now={new Date()}
        onOpen={editor.open}
        actions={(task) => (
          <TaskRowActions
            task={task}
            busy={done.busy || list.isFetching}
            onEdit={canChange ? editor.open : undefined}
            onMove={canChange ? editor.move : undefined}
            onComplete={access.canComplete ? done.complete : undefined}
          />
        )}
      />
      {hidden > 0 && (
        <Typography variant="caption" color="text.secondary">
          Ще {hidden} — в «Усі завдання».
        </Typography>
      )}
      <CardTaskDialog
        editor={editor}
        subject={subject}
        onOpenBoard={(id) => navigate(`/crm/tasks?task=${id}`)}
      />
    </Box>
  );
}
