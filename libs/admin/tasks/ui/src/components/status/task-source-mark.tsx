import { Box } from '@mui/material';

/** A small «KeepinCRM» mark on a task imported by «Оновити з KeepinCRM» (backend TSK-002 R-08). */
export function TaskSourceMark() {
  return (
    <Box
      component="span"
      title="Завдання з KeepinCRM"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        flex: 'none',
        height: 18,
        px: 0.75,
        borderRadius: 1,
        border: 1,
        borderColor: 'divider',
        color: 'text.secondary',
        fontSize: 11,
        fontWeight: 600,
        lineHeight: 1,
      }}
    >
      KeepinCRM
    </Box>
  );
}
