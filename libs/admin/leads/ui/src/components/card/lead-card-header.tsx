import { formatLeadNext, leadSourceLabels } from '@admin/leads/model';
import { Box, Stack, Typography } from '@mui/material';

import { LeadContactList } from './lead-contact-list';
import { LeadTonePill } from '../status/lead-tone-pill';
import { mono } from '../status/mono';

import type { LeadDetail } from '@admin/leads/model';
import type { ReactNode } from 'react';

interface Props {
  lead: LeadDetail;
  now: Date;
  /** The «Менеджер» select; the feature gives it with the managers and the change. */
  owner: ReactNode;
}

/** Top of the lead card: № · category · source, the company, its manager, the next contact and how to reach it. */
export function LeadCardHeader({ lead, now, owner }: Props) {
  const place = [lead.region, lead.industry, lead.scale].filter(Boolean).join(' · ');
  return (
    <Stack sx={{ gap: 1.5 }}>
      <Box>
        <Typography variant="overline" component="p" color="text.secondary">
          {lead.sourceId !== null && (
            <Box component="span" sx={mono}>
              № {lead.sourceId} ·{' '}
            </Box>
          )}
          {lead.category && `категорія ${lead.category} · `}
          {leadSourceLabels[lead.source]}
        </Typography>
        <Typography variant="h5" component="p" sx={{ mt: 0.25 }}>
          {lead.company}
        </Typography>
        {place && (
          <Typography variant="body2" color="text.secondary">
            {place}
          </Typography>
        )}
      </Box>
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
        {owner}
        {lead.nextContactAt && (
          <LeadTonePill tone={lead.isOverdue ? 'error' : 'info'}>
            <Box component="span" sx={mono}>
              {lead.isOverdue ? 'прострочено · ' : 'наступний контакт · '}
              {formatLeadNext(lead.nextContactAt, now)}
            </Box>
          </LeadTonePill>
        )}
      </Stack>
      <LeadContactList lead={lead} callFirst />
    </Stack>
  );
}
