import { canAccess, useAdminSession } from '@admin/core/auth';
import { PageRightsScope } from '@admin/shared/ui';
import { Box, Tab, Tabs } from '@mui/material';
import { useSearchParams } from 'react-router-dom';

import type { ReactNode } from 'react';

type MyDayTab = 'today' | 'tasks';

interface Props {
  /** «Сьогодні»: the leads and tasks of today (page `my-day`). */
  today: ReactNode;
  /** «Усі завдання»: the task board (page `tasks`). */
  tasks: ReactNode;
}

/**
 * «Менеджер сервісу › Мій день» is the one place of a manager's work: «Сьогодні» and «Усі завдання» (the former
 * «Мої завдання», `?tab=tasks`). Each tab keeps its own page of «Права доступу»; a tab without view is hidden.
 */
export function MyDayWorkspace({ today, tasks }: Props) {
  const session = useAdminSession();
  const user = session.status === 'authenticated' ? session.user : null;
  const [params, setParams] = useSearchParams();
  const canToday = !!user && canAccess(user, 'my-day');
  const canTasks = !!user && canAccess(user, 'tasks');
  const tab: MyDayTab =
    (params.get('tab') === 'tasks' && canTasks) || !canToday ? 'tasks' : 'today';

  const select = (next: MyDayTab) =>
    setParams(next === 'tasks' ? { tab: 'tasks' } : {}, { replace: false });

  return (
    <Box>
      {canToday && canTasks && (
        <Tabs
          value={tab}
          onChange={(_, next: MyDayTab) => select(next)}
          aria-label="Мій день"
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab value="today" label="Сьогодні" />
          <Tab value="tasks" label="Усі завдання" />
        </Tabs>
      )}
      {tab === 'today' ? (
        <PageRightsScope page="my-day">{today}</PageRightsScope>
      ) : (
        <PageRightsScope page="tasks">{tasks}</PageRightsScope>
      )}
    </Box>
  );
}
