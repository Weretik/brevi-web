import { Box } from '@mui/material';

import type { LeadTone } from '@admin/leads/model';
import type { ReactNode } from 'react';

/** «Цех» status pill: 24 px, dot, soft `.light` background, `.main` text, always a text label. */
export function LeadTonePill({ tone, children }: { tone: LeadTone; children: ReactNode }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        height: 24,
        px: 1,
        borderRadius: 999,
        typography: 'caption',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        flex: 'none',
        bgcolor: tone === 'default' ? 'action.hover' : `${tone}.light`,
        color: tone === 'default' ? 'text.secondary' : `${tone}.main`,
      }}
    >
      <Box
        component="span"
        aria-hidden
        sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'currentColor' }}
      />
      {children}
    </Box>
  );
}
