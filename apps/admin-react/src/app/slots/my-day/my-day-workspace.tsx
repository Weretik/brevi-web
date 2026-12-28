import { canAccess, useAdminSession } from '@admin/core/auth';
import { PageRightsScope } from '@admin/shared/ui';
import { Box, Tab, Tabs } from '@mui/material';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';

import type { ReactNode } from 'react';

type MyDayTab = 'today' | 'tasks';

const paths: Record<MyDayTab, string> = { today: '/crm/my-day', tasks: '/crm/tasks' };

interface Props {
  /** «Сьогодні» (page `my-day`) or «Усі завдання», the task board (page `tasks`). */
  tab: MyDayTab;
  children: ReactNode;
}

/**
 * The one place of a manager's work: «Мій день» (`/crm/my-day`) and «Усі завдання» (`/crm/tasks`, also the menu item
 * «Завдання») share the tabs. Each keeps its own page of «Права доступу»; a tab without view is hidden. The old
 * address `/crm/my-day?tab=tasks&task=<id>` leads to the board.
 */
export function MyDayWorkspace({ tab, children }: Props) {
  const session = useAdminSession();
  const user = session.status === 'authenticated' ? session.user : null;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const canToday = !!user && canAccess(user, 'my-day');
  const canTasks = !!user && canAccess(user, 'tasks');

  if (tab === 'today' && canTasks && (params.get('tab') === 'tasks' || !canToday)) {
    const task = params.get('task');
    return <Navigate to={task ? `${paths.tasks}?task=${task}` : paths.tasks} replace />;
  }

  return (
    <Box>
      {canToday && canTasks && (
        <Tabs
          value={tab}
          onChange={(_, next: MyDayTab) => navigate(paths[next])}
          aria-label="Мій день"
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab value="today" label="Сьогодні" />
          <Tab value="tasks" label="Усі завдання" />
        </Tabs>
      )}
      <PageRightsScope page={tab === 'today' ? 'my-day' : 'tasks'}>{children}</PageRightsScope>
    </Box>
  );
}
