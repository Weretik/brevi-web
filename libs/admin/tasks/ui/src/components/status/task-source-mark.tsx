import { Chip } from '@mui/material';

/**
 * A small «KeepinCRM» mark on a task imported by «Оновити з KeepinCRM» (backend TSK-002 R-08): an
 * outlined small chip, so its radius and weight come from the theme. A span, as it sits in a card button.
 */
export function TaskSourceMark() {
  return (
    <Chip
      component="span"
      size="small"
      variant="outlined"
      label="KeepinCRM"
      title="Завдання з KeepinCRM"
      sx={{ flex: 'none', color: 'text.secondary' }}
    />
  );
}
