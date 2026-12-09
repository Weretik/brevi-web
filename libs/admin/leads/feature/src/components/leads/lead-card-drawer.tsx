import { leadOwnerChoices } from '@admin/leads/model';
import {
  LeadCallHistory,
  LeadCardHeader,
  LeadInfo,
  LeadOwnerSelect,
  LeadScriptBox,
} from '@admin/leads/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Box, CircularProgress, Divider, Stack } from '@mui/material';

import { LeadCardCall } from './lead-card-call';

import type { LeadCard } from '../../hooks/leads/use-lead-card';
import type { LeadOwner } from '../../hooks/leads/use-lead-owner';
import type { LeadViewer } from '@admin/leads/model';

interface Props {
  card: LeadCard;
  owner: LeadOwner;
  viewer: LeadViewer;
  onClose: () => void;
}

/** The lead card (`?lead=<id>`): who and how to call, what to say, the call form, the sheet row and the history. */
export function LeadCardDrawer({ card, owner, viewer, onClose }: Props) {
  const lead = card.lead;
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
                choices={leadOwnerChoices(lead.owner, owner.managers, viewer)}
                busy={owner.busyId === lead.id}
                onChange={(userId) => owner.change(lead, userId)}
              />
            }
          />
          <LeadScriptBox lead={lead} />
          <LeadCardCall lead={lead} results={card.results} call={card.call} viewer={viewer} />
          <Divider />
          <LeadInfo lead={lead} narrow />
          <LeadCallHistory calls={lead.calls} />
        </Stack>
      )}
    </ReferenceEditorDrawer>
  );
}
