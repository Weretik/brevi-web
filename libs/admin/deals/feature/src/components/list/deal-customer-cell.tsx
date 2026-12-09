import { Box, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

interface Props {
  customerId: string | null;
  customerName: string | null;
}

/**
 * «Клієнт»: a link to the client card when Brevi knows the client; otherwise KeepinCRM's name with
 * a short problem note, and «—» when KeepinCRM had no client either.
 */
export function DealCustomerCell({ customerId, customerName }: Props) {
  if (customerId) {
    return (
      <Link
        component={RouterLink}
        to={`/crm/counterparties/clients/${encodeURIComponent(customerId)}`}
        variant="body2"
        color="primary.dark"
        onClick={(event) => event.stopPropagation()}
      >
        {customerName ?? 'Клієнт'}
      </Link>
    );
  }
  if (!customerName) return <Typography variant="body2">—</Typography>;
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="body2">{customerName}</Typography>
      <Typography variant="caption" color="warning.main">
        клієнта не знайдено в Brevi
      </Typography>
    </Box>
  );
}
