import { leadOwnerChoices } from '@admin/leads/model';
import { LeadCallHistory, LeadCardHeader, LeadInfo, LeadOwnerSelect } from '@admin/leads/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Box, CircularProgress, Divider, Stack } from '@mui/material';

import { LeadCardCall } from './lead-card-call';
import { ConvertLeadDrawer } from '../conversion/convert-lead-drawer';
import { LeadCardClient } from '../conversion/lead-card-client';

import type { LeadCard } from '../../hooks/leads/use-lead-card';
import type { LeadOwner } from '../../hooks/leads/use-lead-owner';
import type { LeadDetail, LeadViewer } from '@admin/leads/model';
import type { ReactNode } from 'react';

/** The tasks of a lead come from the tasks domain; the app puts them into the card. */
export type RenderLeadTasks = (lead: LeadDetail) => ReactNode;

interface Props {
  card: LeadCard;
  owner: LeadOwner;
  viewer: LeadViewer;
  renderTasks?: RenderLeadTasks;
  onClose: () => void;
}

/**
 * The lead card (`?lead=<id>`): who and how to call, what to say, the call form, its tasks, the sheet row and the history.
 * «Перетворити на клієнта» (LEAD-003) opens in the same panel and leads back to the card.
 */
export function LeadCardDrawer({ card, owner, viewer, renderTasks, onClose }: Props) {
  const lead = card.lead;
  if (lead && card.conversion.isOpen)
    return <ConvertLeadDrawer lead={lead} conversion={card.conversion} managers={owner.managers} />;
  return (
    <ReferenceEditorDrawer
      titleId="lead-card-title"
      title={lead?.company ?? 'Лід'}
      description="Картка ліда"
      formId="lead-card"
      paperWidth={600}
      readOnly
      saving={card.call.saving}
      editLabel={null}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={() => undefined}
    >
      {card.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {card.error}
        </Alert>
      )}
      {!lead ? (
        card.loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={28} aria-label="Завантаження ліда" />
          </Box>
        )
      ) : (
        <Stack sx={{ gap: 2.5 }}>
          <LeadCardHeader
            lead={lead}
            now={card.call.now}
            owner={
              <LeadOwnerSelect
                owner={lead.owner}
                choices={leadOwnerChoices(lead.owner, owner.managers, viewer, lead.isConverted)}
                busy={owner.busyId === lead.id}
                onChange={(userId) => owner.change(lead, userId)}
              />
            }
          />
          <LeadCardClient
            lead={lead}
            canConvert={viewer.canEdit}
            onConvert={card.conversion.open}
          />
          <LeadCardCall lead={lead} results={card.results} call={card.call} viewer={viewer} />
          {renderTasks?.(lead)}
          <Divider />
          <LeadInfo lead={lead} narrow />
          <LeadCallHistory calls={lead.calls} />
        </Stack>
      )}
    </ReferenceEditorDrawer>
  );
}
