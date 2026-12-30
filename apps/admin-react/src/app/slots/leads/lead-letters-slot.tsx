import { canAccess, useAdminSession } from '@admin/core/auth';
import { CardLetters } from '@admin/correspondence/feature';
import { Box, Typography } from '@mui/material';

import type { LeadDetail } from '@admin/leads/model';

/** «Листування» inside a lead card (MAIL-001): hidden without «Бачить» on `correspondence`. */
export function LeadLettersSlot({ lead }: { lead: LeadDetail }) {
  const session = useAdminSession();
  if (session.status !== 'authenticated' || !canAccess(session.user, 'correspondence')) return null;
  return (
    <Box component="section" aria-labelledby="lead-card-letters">
      <Typography
        id="lead-card-letters"
        variant="subtitle2"
        component="h3"
        color="text.secondary"
        sx={{ mb: 1.5 }}
      >
        Листування
      </Typography>
      <CardLetters key={lead.id} card={{ leadId: lead.id }} />
    </Box>
  );
}
