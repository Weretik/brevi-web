import { ReferencePageHeader } from '@admin/references/ui';
import { usePageRights } from '@admin/shared/ui';
import { tasksForToday } from '@admin/tasks/model';
import { TaskBoard, TaskMetricStrip, TaskTodayCard } from '@admin/tasks/ui';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { Alert, Box, Button, CircularProgress } from '@mui/material';

import { TaskManagerFilter } from '../../components/board/task-manager-filter';
import { TaskPeriodFilter } from '../../components/board/task-period-filter';
import { TaskDrawer } from '../../components/editor/task-drawer';
import { TaskNotice } from '../../components/notice/task-notice';
import { useTaskBoard } from '../../hooks/board/use-task-board';
import { useTaskEditor } from '../../hooks/editor/use-task-editor';
import { useTaskLink } from '../../hooks/editor/use-task-link';
import { useTaskNotice } from '../../hooks/notice/use-task-notice';

import type { TaskViewer } from '@admin/tasks/model';

/**
 * «Мій день › Усі завдання» (K2, formerly «Мої завдання»). A Manager sees own cards; Director and Admin see
 * everyone's, filter by manager and manage tasks right here in the same side panel.
 */
export default function TaskBoardPage({
  viewer,
  openTaskId = null,
}: {
  viewer: TaskViewer;
  /** `?task=<id>` of the address: a client card opens this task on the board. */
  openTaskId?: number | null;
}) {
  const notice = useTaskNotice();
  const board = useTaskBoard(viewer, notice.notify);
  const editor = useTaskEditor(viewer, notice.notify);
  useTaskLink(openTaskId, editor.open);
  const today = tasksForToday(board.tasks, new Date());
  // «Нове завдання» belongs to «Завдання менеджерам», not to «Мої завдання» (ACC-002).
  const canCreate = usePageRights().can('create', 'manager-tasks');

  return (
    <Box>
      <ReferencePageHeader
        overline="Мій день"
        title="Усі завдання"
        subtitle={
          viewer.isAdmin
            ? 'Дошка завдань усіх менеджерів'
            : 'Перетягніть картку, коли берете завдання в роботу або завершуєте його'
        }
        actions={
          viewer.isAdmin &&
          canCreate && (
            <Button
              variant="contained"
              startIcon={<AddOutlinedIcon />}
              onClick={() => editor.create(board.assigneeUserId)}
            >
              Нове завдання
            </Button>
          )
        }
      />
      {viewer.isAdmin && (
        <TaskManagerFilter
          assignees={board.assignees}
          selectedUserId={board.assigneeUserId}
          onSelect={board.setAssignee}
        />
      )}
      <TaskPeriodFilter selected={board.period} onSelect={board.setPeriod} />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
          gap: 2,
          mb: 2,
        }}
      >
        <TaskTodayCard tasks={today} onOpen={editor.open} />
        <TaskMetricStrip overview={board.overview} compact />
      </Box>
      {(board.error ?? board.moveError) && (
        <Alert
          severity="error"
          sx={{ mb: 1.5 }}
          onClose={board.moveError ? board.clearMoveError : undefined}
          action={
            board.error ? (
              <Button color="inherit" onClick={board.retry}>
                Повторити
              </Button>
            ) : undefined
          }
        >
          {board.error ?? board.moveError}
        </Alert>
      )}
      {board.loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={28} aria-label="Завантаження дошки" />
        </Box>
      ) : (
        <TaskBoard
          tasks={board.tasks}
          viewer={viewer}
          showAssignee={viewer.isAdmin && board.assigneeUserId === null}
          onOpen={editor.open}
          onMove={board.move}
        />
      )}
      <TaskDrawer editor={editor} viewer={viewer} />
      <TaskNotice message={notice.message} onClose={notice.close} />
    </Box>
  );
}
