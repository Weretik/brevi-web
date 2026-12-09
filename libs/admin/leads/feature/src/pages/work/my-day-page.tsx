import { usePageRights } from '@admin/shared/ui';
import { Alert, Box, Button, CircularProgress } from '@mui/material';

import { LeadCardDrawer } from '../../components/leads/lead-card-drawer';
import { MyDayBlocks } from '../../components/my-day/my-day-blocks';
import { MyDayHeader } from '../../components/my-day/my-day-header';
import { LeadNotice } from '../../components/notice/lead-notice';
import { useLeadCard } from '../../hooks/leads/use-lead-card';
import { useLeadOwner } from '../../hooks/leads/use-lead-owner';
import { useLeadParam } from '../../hooks/leads/use-lead-param';
import { useMyDay } from '../../hooks/my-day/use-my-day';
import { useOwnTask } from '../../hooks/my-day/use-own-task';
import { useLeadNotice } from '../../hooks/notice/use-lead-notice';

import type { LeadViewer } from '@admin/leads/model';

/**
 * «Менеджер сервісу › Мій день» (LEAD-001): what the manager does today — own leads to call, tasks from the head,
 * CRM tasks by clients and leads, and own reminders. «Дзвонити» opens the lead card here (`?lead=<id>`).
 */
export default function MyDayPage({
  viewer,
  freeLeadsPath,
}: {
  viewer: LeadViewer;
  freeLeadsPath: string;
}) {
  const notice = useLeadNotice();
  const state = useMyDay(notice.notify);
  const ownTask = useOwnTask(notice.notify);
  const param = useLeadParam();
  const card = useLeadCard(param.leadId, notice.notify);
  const owner = useLeadOwner(notice.notify);
  const { can } = usePageRights();
  const now = new Date();

  return (
    <>
      <MyDayHeader day={state.day} now={now} freeLeadsPath={freeLeadsPath} />
      {state.error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={state.retry}>
              Повторити
            </Button>
          }
        >
          {state.error}
        </Alert>
      ) : state.loading || !state.day ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={28} aria-label="Завантаження «Мій день»" />
        </Box>
      ) : (
        <MyDayBlocks
          day={state.day}
          state={state}
          ownTask={ownTask}
          now={now}
          canDone={can('edit', 'tasks')}
          canAdd={can('edit')}
          onOpenLead={param.open}
        />
      )}
      {param.leadId !== null && (
        <LeadCardDrawer card={card} owner={owner} viewer={viewer} onClose={param.close} />
      )}
      <LeadNotice message={notice.message} onClose={notice.close} />
    </>
  );
}
