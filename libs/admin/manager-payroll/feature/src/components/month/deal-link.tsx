import { Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

interface Props {
  dealId: string;
  title: string;
}

/** The deal's title; opens the deal on «Угоди», which checks its own right. */
export function DealLink({ dealId, title }: Props) {
  return (
    <Link
      component={RouterLink}
      sx={{ color: 'primary.dark' }}
      to={`/crm/deals?deal=${dealId}`}
      underline="hover"
    >
      {title}
    </Link>
  );
}
