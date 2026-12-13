import { useGetCustomerHistoryQuery } from '@admin/counterparties/data-access';
import { describeCustomerChange, formatCardMoment } from '@admin/counterparties/model';
import { CardSection } from '@admin/shared/ui';
import { Alert, Box, CircularProgress, Pagination, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import { CustomerChangeFields } from './customer-change-fields';
import { customerError } from '../../errors/customer-error';

/**
 * «Історія змін» of a client card (CP-002): every change, newest first, 20 per page: when, who
 * (a staff member or «KeepinCRM») and what changed (field, was, became).
 */
export function CustomerHistory({ customerPublicId }: { customerPublicId: string }) {
  const [page, setPage] = useState(1);
  const query = useGetCustomerHistoryQuery({ customerId: customerPublicId, page });
  const data = query.currentData;
  const pages = data ? Math.ceil(data.total / data.pageSize) : 0;
  return (
    <CardSection title="Історія змін">
      {query.isFetching && !data && <CircularProgress aria-label="Завантаження історії" />}
      {query.error && <Alert severity="error">{customerError(query.error)}</Alert>}
      {data && data.items.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Змін ще не було. Історія ведеться з 13.12.2026.
        </Typography>
      )}
      <Stack component="ol" spacing={1.5} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {data?.items.map((line, index) => (
          <Box
            component="li"
            key={`${line.occurredAt}-${index}`}
            sx={{ borderBottom: 1, borderColor: 'divider', pb: 1.5 }}
          >
            <Typography variant="body2" color="text.secondary">
              {formatCardMoment(line.occurredAt)} · {line.authorName}
            </Typography>
            <Typography variant="subtitle2">{describeCustomerChange(line)}</Typography>
            <CustomerChangeFields changes={line.changes} />
          </Box>
        ))}
      </Stack>
      {pages > 1 && (
        <Pagination
          sx={{ mt: 2 }}
          count={pages}
          page={page}
          onChange={(_, next) => setPage(next)}
          aria-label="Сторінки історії"
        />
      )}
    </CardSection>
  );
}
