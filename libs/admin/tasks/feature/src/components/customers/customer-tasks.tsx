import { useListTasksQuery } from '@admin/tasks/data-access';
import { TasksTable } from '@admin/tasks/ui';
import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, Stack } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { CustomerOwnTaskDialog } from './customer-own-task-dialog';
import { useCustomerOwnTask } from '../../hooks/editor/use-customer-own-task';

import type { GridPaginationModel } from '@mui/x-data-grid';

interface Props {
  customerPublicId: string;
  /** The client's name, shown in «Нове завдання». */
  customerName: string;
  /** «Мій день» Edit: «Додати завдання» and «Редагувати» an own task (правка 19.12 п.54). */
  canAdd: boolean;
  /** The card's period: tasks created in it (Kyiv days). */
  from?: string;
  to?: string;
}

/**
 * Client card tab «Завдання менеджерам» (CARD-001, правка 19.12 п.54): open and done tasks about this
 * client (also of clients merged into it), 20 per page. A Manager sees only own tasks, as on «Мої
 * завдання». «Додати завдання» gives oneself the next step with the client set; a row opens the task:
 * an own task to edit, another one to read.
 */
export function CustomerTasks({ customerPublicId, customerName, canAdd, from, to }: Props) {
  const navigate = useNavigate();
  const editor = useCustomerOwnTask(customerPublicId);
  const openBoard = (id: number) => navigate(`/crm/my-day?tab=tasks&task=${id}`);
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

  return (
    <Stack sx={{ gap: 1.5 }}>
      {canAdd && (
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
      <TasksTable
        rows={list.data?.items ?? []}
        rowCount={list.data?.total ?? 0}
        loading={list.isFetching}
        narrowed={Boolean(from || to)}
        paginationModel={pagination}
        onPaginationModelChange={setPagination}
        onOpen={(id) => (canAdd ? editor.open(id) : openBoard(id))}
      />
      <CustomerOwnTaskDialog editor={editor} customerName={customerName} onOpenBoard={openBoard} />
    </Stack>
  );
}
