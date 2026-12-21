import { Box, Button, Stack, Typography } from '@mui/material';

import type { ReactNode } from 'react';

export interface CustomerNameRow {
  readonly id: string;
  readonly name: string;
  /** Lines under the name: the code, the IBAN, the address. */
  readonly lines: readonly { readonly text: string; readonly mono?: boolean }[];
}

export interface CustomerNamesListProps {
  label: string;
  rows: readonly CustomerNameRow[];
  emptyText: string;
  canEdit: boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  /** «Додати юрособу» or «Додати назву». */
  addButton: ReactNode;
}

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

/** A list of «Юридичні особи та назви» (CP-004): the name, its details, «Редагувати» and «Видалити». */
export function CustomerNamesList(props: CustomerNamesListProps) {
  const { label, rows, emptyText, canEdit, onEdit, onDelete, addButton } = props;
  return (
    <Box>
      {!rows.length && (
        <Typography variant="body2" color="text.secondary">
          {emptyText}
        </Typography>
      )}
      <Box component="ul" aria-label={label} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {rows.map((row) => (
          <Stack
            key={row.id}
            component="li"
            direction="row"
            sx={{
              py: 1,
              gap: 1,
              borderTop: 1,
              borderColor: 'divider',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              '&:first-of-type': { borderTop: 0, pt: 0 },
            }}
          >
            <Box sx={{ minWidth: 0, flex: '1 1 200px' }}>
              <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{row.name}</Typography>
              {row.lines.map((line) => (
                <Typography
                  key={line.text}
                  variant="body2"
                  color="text.secondary"
                  sx={{ overflowWrap: 'anywhere', ...(line.mono ? mono : {}) }}
                >
                  {line.text}
                </Typography>
              ))}
            </Box>
            {canEdit && (
              <Stack direction="row">
                <Button
                  size="small"
                  aria-label={`Редагувати ${row.name}`}
                  onClick={() => onEdit(row.id)}
                >
                  Редагувати
                </Button>
                <Button
                  size="small"
                  color="error"
                  aria-label={`Видалити ${row.name}`}
                  onClick={() => onDelete(row.id)}
                >
                  Видалити
                </Button>
              </Stack>
            )}
          </Stack>
        ))}
      </Box>
      {canEdit && <Box sx={{ mt: 1 }}>{addButton}</Box>}
    </Box>
  );
}
