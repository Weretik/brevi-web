import { useListTasksQuery } from '@admin/tasks/data-access';
import { TaskRowActions, TasksTable } from '@admin/tasks/ui';
import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, Stack } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { CardTaskDialog } from './card-task-dialog';
import { useCardTask } from '../../hooks/editor/use-card-task';
import { useCompleteTask } from '../../hooks/editor/use-complete-task';

import type { CardTaskAccess, CardTaskSubject } from '@admin/tasks/model';
import type { GridPaginationModel } from '@mui/x-data-grid';

interface Props {
  customerPublicId: string;
  /** The client's name, shown in the dialog. */
  customerName: string;
  access: CardTaskAccess;
  /** The card's period: tasks created in it (Kyiv days). */
  from?: string;
  to?: string;
}

/**
 * Client card tab «Завдання менеджерам» (CARD-001, правка 19.12 п.54, правка 74): open and done tasks about
 * this client (also of clients merged into it), 20 per page. A Manager sees only own tasks. An open task has
 * «Редагувати», «Перенести» and «Виконано»; it is the same task as on «Мій день» and «Усі завдання».
 */
export function CustomerTasks({ customerPublicId, customerName, access, from, to }: Props) {
  const navigate = useNavigate();
  const subject: CardTaskSubject = {
    kind: 'customer',
    publicId: customerPublicId,
    name: customerName,
  };
  const editor = useCardTask(subject, access);
  const done = useCompleteTask();
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 20 });
  const list = useListTasksQuery({
    search: '',
    filter: 'All',
    assigneeUserId: null,
    page: pagination.page + 1,
    pageSize: pagination.pageSize,
    customerPublicId,
    from,
    to,
  });
  const canChange = access.canAdd || access.canManage;

  return (
    <Stack sx={{ gap: 1.5 }}>
      {access.canAdd && (
        <Box>
          <Button variant="contained" startIcon={<AddIcon />} onClick={editor.create}>
            Додати завдання
          </Button>
        </Box>
      )}
      {list.isError && (
        <Alert
          severity="error"
          action={<Button onClick={() => void list.refetch()}>Повторити</Button>}
        >
          Не вдалося завантажити завдання клієнта.
        </Alert>
      )}
      {done.error && (
        <Alert severity="error" onClose={done.clearError}>
          {done.error}
        </Alert>
      )}
      <TasksTable
        rows={list.data?.items ?? []}
        rowCount={list.data?.total ?? 0}
        loading={list.isFetching}
        narrowed={Boolean(from || to)}
        paginationModel={pagination}
        onPaginationModelChange={setPagination}
        onOpen={editor.open}
        actions={
          canChange || access.canComplete
            ? (task) => (
                <TaskRowActions
                  task={task}
                  busy={done.busy || list.isFetching}
                  onEdit={canChange ? editor.open : undefined}
                  onMove={canChange ? editor.move : undefined}
                  onComplete={access.canComplete ? done.complete : undefined}
                />
              )
            : undefined
        }
      />
      <CardTaskDialog
        editor={editor}
        subject={subject}
        onOpenBoard={(id) => navigate(`/crm/tasks?task=${id}`)}
      />
    </Stack>
  );
}
