import { useGetCustomerLeadsQuery } from '@admin/leads/data-access';
import { formatLeadMoment, leadSourceLabels } from '@admin/leads/model';
import { LeadCallHistory } from '@admin/leads/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { CardSection } from '@admin/shared/ui';
import { Alert, Box, Button, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import type { CustomerLead } from '@admin/leads/model';

function LeadHistory({ lead }: { lead: CustomerLead }) {
  return (
    <Stack sx={{ gap: 1 }}>
      <Box>
        <Link component={RouterLink} to={`/crm/leads?lead=${lead.id}`} sx={{ fontWeight: 600 }}>
          {lead.company}
        </Link>
        <Typography variant="body2" color="text.secondary">
          {[
            leadSourceLabels[lead.source],
            lead.owner && `менеджер ${lead.owner.name}`,
            `став клієнтом ${formatLeadMoment(lead.convertedAt)}, ${lead.convertedBy.name}`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </Typography>
      </Box>
      {lead.note && (
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
          {lead.note}
        </Typography>
      )}
      <LeadCallHistory calls={lead.calls} />
    </Stack>
  );
}

/** «Історія ліда» of a client card (LEAD-003 R-09): the leads it came from; nothing for a client without them. */
export function CustomerLeads({ customerPublicId }: { customerPublicId: string }) {
  const query = useGetCustomerLeadsQuery(customerPublicId);
  const leads = query.currentData ?? [];
  if (query.isError)
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={() => void query.refetch()}>
            Повторити
          </Button>
        }
      >
        {adminApiErrorMessage(query.error, 'Не вдалося завантажити історію ліда.')}
      </Alert>
    );
  if (leads.length === 0) return null;
  return (
    <CardSection title="Історія ліда">
      <Stack sx={{ gap: 2.5 }}>
        {leads.map((lead) => (
          <LeadHistory key={lead.id} lead={lead} />
        ))}
      </Stack>
    </CardSection>
  );
}
