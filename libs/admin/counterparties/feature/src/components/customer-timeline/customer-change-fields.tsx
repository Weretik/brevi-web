import { changeValue } from '@admin/counterparties/model';
import { Box, Typography } from '@mui/material';

import type { CustomerChangeField } from '@admin/counterparties/model';

/** «Поле: було → стало» per changed field of a history line; an empty value is «—». */
export function CustomerChangeFields({ changes }: { changes: readonly CustomerChangeField[] }) {
  if (changes.length === 0) return null;
  return (
    <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', minWidth: 0 }}>
      {changes.map((change, index) => (
        <Typography key={`${change.field}-${index}`} component="li" variant="body2">
          <Box component="span" sx={{ color: 'text.secondary' }}>
            {change.field}:
          </Box>{' '}
          <Box component="span" sx={{ textDecoration: change.from ? 'line-through' : undefined }}>
            {changeValue(change.from)}
          </Box>{' '}
          → {changeValue(change.to)}
        </Typography>
      ))}
    </Box>
  );
}
