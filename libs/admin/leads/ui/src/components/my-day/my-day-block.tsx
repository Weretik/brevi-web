import { Box, Paper, Stack, Typography } from '@mui/material';

import { mono } from '../status/mono';

import type { ReactNode } from 'react';

interface Props {
  id: string;
  title: string;
  /** Open items; done tasks are in the list but not in the count. */
  count: number;
  /** Rows to show; `count` unless some are done. */
  rowCount?: number;
  /** Plain words when the block has nothing for the day. */
  empty: string;
  children: ReactNode;
  /** Under the list, such as the form of «Мої нагадування собі». */
  footer?: ReactNode;
}

/** A data card of «Мій день»: title with the count, its rows or a short empty line. */
export function MyDayBlock({ id, title, count, rowCount = count, empty, children, footer }: Props) {
  return (
    <Paper
      variant="outlined"
      component="section"
      aria-labelledby={id}
      sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'baseline',
          gap: 1,
          px: 2,
          py: 1.5,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Typography id={id} variant="h6" component="h2">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={mono}>
          {count}
        </Typography>
      </Stack>
      {rowCount === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 2 }}>
          {empty}
        </Typography>
      ) : (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {children}
        </Box>
      )}
      {footer && (
        <Box sx={{ mt: 'auto', px: 2, py: 1.5, borderTop: 1, borderColor: 'divider' }}>
          {footer}
        </Box>
      )}
    </Paper>
  );
}
