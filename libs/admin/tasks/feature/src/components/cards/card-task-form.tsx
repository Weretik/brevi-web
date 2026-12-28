import { OwnTaskFormFields, TaskDueFields } from '@admin/tasks/ui';
import { MenuItem, Stack, TextField, Typography } from '@mui/material';

import type { CardTask } from '../../hooks/editor/use-card-task';

/** The fields of a card's task: all of them, or only the date and the time for «Перенести». */
export function CardTaskForm({ editor }: { editor: CardTask }) {
  if (editor.mode?.kind === 'move')
    return (
      <Stack sx={{ gap: 2, pt: 1 }}>
        <Typography sx={{ fontWeight: 700 }}>{editor.task?.title}</Typography>
        <TaskDueFields
          values={editor.values}
          error={editor.showErrors ? editor.errors.due : undefined}
          disabled={editor.saving}
          onChange={editor.change}
        />
      </Stack>
    );
  return (
    <>
      {editor.assignees && (
        <TextField
          select
          required
          fullWidth
          label="Відповідальний"
          value={editor.assigneeUserId ?? ''}
          disabled={editor.saving}
          error={Boolean(editor.assigneeError)}
          helperText={editor.assigneeError}
          onChange={(event) => editor.setAssignee(Number(event.target.value))}
          sx={{ my: 1 }}
        >
          {editor.assignees.map((manager) => (
            <MenuItem key={manager.userId} value={manager.userId}>
              {manager.name}
            </MenuItem>
          ))}
        </TextField>
      )}
      <OwnTaskFormFields
        values={editor.values}
        errors={editor.errors}
        showErrors={editor.showErrors}
        disabled={editor.saving}
        onChange={editor.change}
      />
    </>
  );
}
