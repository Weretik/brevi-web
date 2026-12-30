import { customerCardHref, formatLeadMoment, leadWithoutCardNote } from '@admin/leads/model';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import { Box, Button, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import type { LeadDetail } from '@admin/leads/model';

interface Props {
  lead: LeadDetail;
  /** «Ліди» edit. */
  canConvert: boolean;
  onConvert: () => void;
}

/** «Клієнт» of the lead card: the client it became, or «Перетворити на клієнта» for any lead without one. */
export function LeadCardClient({ lead, canConvert, onConvert }: Props) {
  const note = leadWithoutCardNote(lead);
  if (!lead.client && !canConvert && !note) return null;
  return (
    <Box
      component="section"
      aria-labelledby="lead-card-client"
      sx={{ display: 'grid', gap: 0.75, justifyItems: 'start' }}
    >
      <Typography id="lead-card-client" variant="subtitle2" component="h3" color="text.secondary">
        Клієнт
      </Typography>
      {lead.client ? (
        <>
          <Link
            component={RouterLink}
            to={customerCardHref(lead.client.customerId)}
            sx={{ fontWeight: 600 }}
          >
            {lead.client.name}
          </Link>
          <Typography variant="body2" color="text.secondary">
            Лід став клієнтом {formatLeadMoment(lead.client.at)}, {lead.client.by.name}
          </Typography>
        </>
      ) : (
        <>
          {note && (
            <Typography variant="body2" color="warning.main">
              {note}
            </Typography>
          )}
          {canConvert && (
            <Button variant="outlined" startIcon={<PersonAddAltOutlinedIcon />} onClick={onConvert}>
              Перетворити на клієнта
            </Button>
          )}
        </>
      )}
    </Box>
  );
}
