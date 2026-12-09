import { Box, Typography } from '@mui/material';

import type { ReactNode } from 'react';

interface Props {
  title: string;
  children: ReactNode;
  /** Right of the title: a total or a hint. */
  aside?: ReactNode;
}

/** A bordered block of the item side panel with a small caps title. */
export function ProductionItemSection({ title, aside, children }: Props) {
  return (
    <Box
      component="section"
      sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2, bgcolor: 'background.paper' }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 0.5 }}>
        <Typography variant="overline" color="text.secondary" component="h3">
          {title}
        </Typography>
        {aside && (
          <Typography variant="body2" color="text.secondary" component="div">
            {aside}
          </Typography>
        )}
      </Box>
      {children}
    </Box>
  );
}
