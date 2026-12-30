import { Box, LinearProgress, Pagination, Paper, Typography } from '@mui/material';

import type { ReactNode } from 'react';

interface Props {
  label: string;
  empty: string;
  isEmpty: boolean;
  loading: boolean;
  total: number;
  page: number;
  pageSize: number;
  onPage: (page: number) => void;
  /** `LetterRow` items. */
  children: ReactNode;
}

/** A page of letters, newest first; an empty one says why. Narrow enough for the lead side panel. */
export function LetterList(props: Props) {
  const { label, empty, isEmpty, loading, total, page, pageSize, onPage, children } = props;
  const pages = Math.ceil(total / pageSize);
  return (
    <Paper variant="outlined" sx={{ minWidth: 0, overflow: 'hidden' }}>
      {loading && <LinearProgress aria-label="Завантаження листів" />}
      {isEmpty ? (
        !loading && (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
            {empty}
          </Typography>
        )
      ) : (
        <Box component="ul" aria-label={label} sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {children}
        </Box>
      )}
      {pages > 1 && (
        <Pagination
          count={pages}
          page={page}
          aria-label="Сторінки листів"
          sx={{ p: 1, display: 'flex', justifyContent: 'center' }}
          onChange={(_event, next) => onPage(next)}
        />
      )}
    </Paper>
  );
}
