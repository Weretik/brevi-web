import { Box, Chip, Paper, Stack, Typography } from '@mui/material';

import type { ReactNode } from 'react';

interface Props {
  /** Plan is «info», fact is «success»: the same block, told apart by colour and words. */
  tone: 'info' | 'success';
  title: string;
  total: string;
  state: string;
  hint: string;
  actions?: ReactNode;
  children?: ReactNode;
}

/** One of the two equal blocks of the «Тканина» card: a coloured head with the total, then its table. */
export function ItemFabricBlock({ tone, title, total, state, hint, actions, children }: Props) {
  return (
    <Paper
      variant="outlined"
      component="section"
      aria-label={title}
      sx={{ overflow: 'hidden', borderColor: `${tone}.main`, borderLeftWidth: 6 }}
    >
      <Box sx={{ bgcolor: `${tone}.light`, px: 2, py: 1.5 }}>
        <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="h5" component="h3" sx={{ color: `${tone}.main` }}>
            {title}
          </Typography>
          <Typography
            variant="h5"
            component="span"
            sx={{ fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' }}
          >
            {total}
          </Typography>
          <Chip size="small" variant="outlined" color={tone} label={state} />
        </Stack>
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          {hint}
        </Typography>
        {actions && (
          <Stack direction="row" sx={{ gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
            {actions}
          </Stack>
        )}
      </Box>
      {children}
    </Paper>
  );
}
