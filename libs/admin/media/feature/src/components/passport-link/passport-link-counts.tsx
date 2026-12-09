import { Box, Paper, Typography } from '@mui/material';

import type { PassportLinkReport } from '@admin/products/model';

/** Metric strip of a link report: linked, already linked, not linked. */
export function PassportLinkCounts({ report }: { report: PassportLinkReport }) {
  const cells = [
    { label: 'Прив’язано', value: report.linked, tone: 'success.main' },
    { label: 'Вже були прив’язані', value: report.alreadyLinked, tone: 'text.primary' },
    {
      label: 'Не прив’язано',
      value: report.notMatched,
      tone: report.notMatched ? 'warning.main' : 'text.primary',
    },
  ];
  return (
    <Paper variant="outlined" sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
      {cells.map((cell, index) => (
        <Box key={cell.label} sx={{ p: 1.5, borderLeft: index ? 1 : 0, borderColor: 'divider' }}>
          <Typography variant="overline" color="text.secondary" component="p">
            {cell.label}
          </Typography>
          <Typography
            sx={{
              fontFamily: 'var(--admin-font-mono)',
              fontSize: 22,
              fontWeight: 600,
              color: cell.tone,
            }}
          >
            {cell.value}
          </Typography>
        </Box>
      ))}
    </Paper>
  );
}
