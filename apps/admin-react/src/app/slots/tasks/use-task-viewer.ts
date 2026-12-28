import { canAccess, useAdminSession } from '@admin/core/auth';

import type { CardTaskAccess, TaskViewer } from '@admin/tasks/model';

/** The signed-in staff member as the task pages see them: «Завдання менеджерам» manages every task (ACC-002). */
export function useTaskViewer(): TaskViewer {
  const session = useAdminSession();
  return session.status === 'authenticated'
    ? {
        userId: Number(session.user.id),
        isAdmin: canAccess(session.user, 'manager-tasks'),
        canSeeLeads: canAccess(session.user, 'leads'),
      }
    : { userId: null, isAdmin: false };
}

/** What the signed-in person may do with the tasks of a client or lead card (правка 74). */
export function useCardTaskAccess(): CardTaskAccess {
  const session = useAdminSession();
  const user = session.status === 'authenticated' ? session.user : null;
  const can = (page: string, action?: Parameters<typeof canAccess>[2]) =>
    user !== null && canAccess(user, page, action);
  return {
    viewerUserId: user ? Number(user.id) : null,
    canSee: can('tasks'),
    canAdd: can('my-day', 'edit'),
    canGive: can('manager-tasks', 'create'),
    canManage: can('manager-tasks', 'edit'),
    canComplete: can('tasks', 'edit'),
  };
}
