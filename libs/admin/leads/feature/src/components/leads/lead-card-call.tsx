import { isLeadOpen } from '@admin/leads/model';
import { LeadCallForm } from '@admin/leads/ui';
import { Alert, Box, Typography } from '@mui/material';

import type { LeadCall } from '../../hooks/leads/use-lead-call';
import type { LeadCallResult, LeadDetail, LeadViewer } from '@admin/leads/model';

interface Props {
  lead: LeadDetail;
  results: readonly LeadCallResult[];
  call: LeadCall;
  viewer: LeadViewer;
}

/** «Записати дзвінок»: the result buttons, the next contact with quick picks, a comment and «Зберегти». */
export function LeadCardCall({ lead, results, call, viewer }: Props) {
  const reason = !viewer.canEdit
    ? 'Записувати дзвінки може менеджер, якому дано право редагувати «Ліди».'
    : lead.isConverted
      ? 'Лід уже став клієнтом: дзвінки в ньому більше не записуються.'
      : !isLeadOpen(lead.stage)
        ? 'Лід закрито: дзвінки більше не записуються.'
        : !lead.owner
          ? 'Спершу оберіть менеджера: дзвінки записує той, хто веде лід.'
          : null;
  return (
    <Box component="section" aria-labelledby="lead-card-call" sx={{ display: 'grid', gap: 1.5 }}>
      <Typography id="lead-card-call" variant="subtitle2" component="h3" color="text.secondary">
        Записати дзвінок
      </Typography>
      {reason ? (
        <Typography variant="body2" color="text.secondary">
          {reason}
        </Typography>
      ) : (
        <>
          {call.error && <Alert severity="error">{call.error}</Alert>}
          <LeadCallForm
            company={lead.company}
            results={results}
            values={call.values}
            errors={call.errors}
            showErrors={call.showErrors}
            saving={call.saving}
            now={call.now}
            onChange={call.change}
            onSubmit={() => void call.submit()}
          />
        </>
      )}
    </Box>
  );
}
