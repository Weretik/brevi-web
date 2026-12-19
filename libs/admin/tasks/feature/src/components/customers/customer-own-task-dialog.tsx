import { formatTaskDue, taskStatusLabels } from '@admin/tasks/model';
import { OwnTaskFormFields } from '@admin/tasks/ui';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';

import type { CustomerOwnTask } from '../../hooks/editor/use-customer-own-task';

interface Props {
  editor: CustomerOwnTask;
  customerName: string;
  onOpenBoard: (id: number) => void;
}

function title(editor: CustomerOwnTask): string {
  if (editor.mode?.kind === 'create') return 'Нове завдання';
  return editor.task
    ? `${editor.task.number} ${editor.editable ? '· редагування' : ''}`.trim()
    : 'Завдання';
}

/**
 * «Додати завдання» / «Редагувати» on a client card (правка 19.12 п.54): the client is set by the
 * card. A task given by somebody else shows read-only with a link to «Мої завдання».
 */
export function CustomerOwnTaskDialog({ editor, customerName, onOpenBoard }: Props) {
  const task = editor.task;
  return (
    <Dialog
      open={editor.mode !== null}
      onClose={editor.saving ? undefined : editor.close}
      fullWidth
      maxWidth="sm"
      aria-labelledby="customer-own-task-title"
    >
      <DialogTitle id="customer-own-task-title">{title(editor)}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Клієнт: {customerName}
        </Typography>
        {editor.loading && <CircularProgress size={28} aria-label="Завантаження завдання" />}
        {editor.loadError && <Alert severity="error">{editor.loadError}</Alert>}
        {editor.editable ? (
          <OwnTaskFormFields
            values={editor.values}
            errors={editor.errors}
            showErrors={editor.showErrors}
            disabled={editor.saving}
            onChange={editor.change}
          />
        ) : (
          task && (
            <Stack sx={{ gap: 1 }}>
              <Typography sx={{ fontWeight: 700 }}>{task.title}</Typography>
              <Typography variant="body2">
                {taskStatusLabels[task.status]} ·{' '}
                {formatTaskDue(task.dueAt, new Date(), task.isOverdue)} · {task.assignee.name}
              </Typography>
              {task.description && (
                <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                  {task.description}
                </Typography>
              )}
              <Alert severity="info">
                Це завдання поставив {task.author.name}. Змінити його можна в «Завдання менеджерам».
              </Alert>
            </Stack>
          )
        )}
        {editor.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {editor.error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        {task && (
          <Button onClick={() => onOpenBoard(task.id)} disabled={editor.saving}>
            Відкрити в «Мої завдання»
          </Button>
        )}
        <Button onClick={editor.close} disabled={editor.saving}>
          {editor.editable ? 'Скасувати' : 'Закрити'}
        </Button>
        {editor.editable && (
          <Button variant="contained" onClick={() => void editor.submit()} disabled={editor.saving}>
            {editor.saving && <CircularProgress color="inherit" size={18} sx={{ mr: 1 }} />}
            {editor.mode?.kind === 'create' ? 'Додати завдання' : 'Зберегти'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
