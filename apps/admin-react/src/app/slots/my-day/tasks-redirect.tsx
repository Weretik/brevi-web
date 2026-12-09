import { Navigate, useSearchParams } from 'react-router-dom';

/** The old «Мої завдання» address (`/crm/tasks?task=<id>`) now opens «Мій день › Усі завдання». */
export function TasksRedirect({ myDayPath }: { myDayPath: string }) {
  const [params] = useSearchParams();
  const task = params.get('task');
  const query = new URLSearchParams({ tab: 'tasks', ...(task ? { task } : {}) });
  return <Navigate to={`${myDayPath}?${query.toString()}`} replace />;
}
