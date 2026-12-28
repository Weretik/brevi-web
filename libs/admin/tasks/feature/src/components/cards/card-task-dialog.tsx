import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';

import { CardTaskForm } from './card-task-form';
import { CardTaskView } from './card-task-view';

import type { CardTask } from '../../hooks/editor/use-card-task';
import type { CardTaskSubject } from '@admin/tasks/model';

interface Props {
  editor: CardTask;
  subject: CardTaskSubject;
  onOpenBoard: (id: number) => void;
}

function title({ mode, task, editable }: CardTask): string {
  if (mode?.kind === 'create') return 'Нове завдання';
  if (!task) return 'Завдання';
  if (!editable) return task.number;
  return `${task.number} · ${mode?.kind === 'move' ? 'перенесення' : 'редагування'}`;
}

const submitLabels = {
  create: 'Додати завдання',
  open: 'Зберегти',
  move: 'Перенести',
} as const;

/**
 * «Додати завдання», «Редагувати» and «Перенести» on a client or lead card (правка 19.12 п.54, правка
 * 74): the client or lead is set by the card. A task the person may not change shows read-only.
 */
export function CardTaskDialog({ editor, subject, onOpenBoard }: Props) {
  const task = editor.task;
  return (
    <Dialog
      open={editor.mode !== null}
      onClose={editor.saving ? undefined : editor.close}
      fullWidth
      maxWidth="sm"
      aria-labelledby="card-task-title"
    >
      <DialogTitle id="card-task-title">{title(editor)}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {subject.kind === 'customer' ? 'Клієнт' : 'Лід'}: {subject.name}
        </Typography>
        {editor.loading && <CircularProgress size={28} aria-label="Завантаження завдання" />}
        {editor.loadError && <Alert severity="error">{editor.loadError}</Alert>}
        {editor.editable ? <CardTaskForm editor={editor} /> : task && <CardTaskView task={task} />}
        {editor.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {editor.error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        {task && (
          <Button onClick={() => onOpenBoard(task.id)} disabled={editor.saving}>
            Відкрити в «Усі завдання»
          </Button>
        )}
        <Button onClick={editor.close} disabled={editor.saving}>
          {editor.editable ? 'Скасувати' : 'Закрити'}
        </Button>
        {editor.editable && editor.mode && (
          <Button variant="contained" onClick={() => void editor.submit()} disabled={editor.saving}>
            {editor.saving && <CircularProgress color="inherit" size={18} sx={{ mr: 1 }} />}
            {submitLabels[editor.mode.kind]}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
