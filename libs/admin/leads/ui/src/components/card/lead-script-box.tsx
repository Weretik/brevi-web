import { leadScript } from '@admin/leads/model';
import { Box, Typography } from '@mui/material';

import type { LeadDetail } from '@admin/leads/model';

/** «Що сказати»: the opening line built from the signal and the offer, and whom to ask for. */
export function LeadScriptBox({ lead }: { lead: LeadDetail }) {
  return (
    <Box
      component="section"
      aria-label="Що сказати"
      sx={{ bgcolor: 'grey.900', color: 'grey.100', borderRadius: 2, px: 2.5, py: 2 }}
    >
      <Typography variant="overline" component="p" sx={{ color: 'grey.400' }}>
        Що сказати
      </Typography>
      <Typography sx={{ fontSize: 16, fontWeight: 600, lineHeight: 1.45, mt: 0.5 }}>
        «{leadScript(lead)}»
      </Typography>
      {lead.whomToCall && (
        <Typography variant="body2" sx={{ color: 'grey.400', mt: 1 }}>
          Просити: {lead.whomToCall}
        </Typography>
      )}
    </Box>
  );
}
