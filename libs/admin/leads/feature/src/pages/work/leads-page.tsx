import { ReferencePageHeader } from '@admin/references/ui';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { Button } from '@mui/material';

import { LeadCardDrawer } from '../../components/leads/lead-card-drawer';
import { LeadsList } from '../../components/leads/leads-list';
import { NewLeadDrawer } from '../../components/leads/new-lead-drawer';
import { LeadNotice } from '../../components/notice/lead-notice';
import { useLeadCard } from '../../hooks/leads/use-lead-card';
import { useLeadOwner } from '../../hooks/leads/use-lead-owner';
import { useLeadParam } from '../../hooks/leads/use-lead-param';
import { useLeadsList } from '../../hooks/leads/use-leads-list';
import { useNewLead } from '../../hooks/leads/use-new-lead';
import { useLeadNotice } from '../../hooks/notice/use-lead-notice';

import type { RenderLeadTasks } from '../../components/leads/lead-card-drawer';
import type { LeadViewer } from '@admin/leads/model';

/**
 * «Менеджер сервісу › Ліди» (LEAD-001): every lead from the sheet, KeepinCRM and «Додати ліда» in one table. The
 * «Менеджер» select takes, gives or frees a lead; a row opens the lead card (`?lead=<id>`) to call and record.
 */
export default function LeadsPage({
  viewer,
  renderLeadTasks,
}: {
  viewer: LeadViewer;
  renderLeadTasks?: RenderLeadTasks;
}) {
  const notice = useLeadNotice();
  const param = useLeadParam();
  const list = useLeadsList(viewer.canEdit ? 'Free' : 'All');
  const owner = useLeadOwner(notice.notify);
  const card = useLeadCard(param.leadId, notice.notify);
  const newLead = useNewLead(viewer, notice.notify, param.open);

  return (
    <>
      <ReferencePageHeader
        overline="Менеджер сервісу"
        title="Ліди"
        subtitle="З таблиці «Лиды Brevi», з KeepinCRM і додані вручну: візьміть вільні собі, і вони з’являться в «Мій день»"
        actions={
          viewer.canEdit && (
            <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={newLead.open}>
              Додати ліда
            </Button>
          )
        }
      />
      <LeadsList list={list} owner={owner} viewer={viewer} onOpen={param.open} />
      {param.leadId !== null && (
        <LeadCardDrawer
          card={card}
          owner={owner}
          viewer={viewer}
          renderTasks={renderLeadTasks}
          onClose={param.close}
        />
      )}
      {newLead.isOpen && <NewLeadDrawer form={newLead} />}
      <LeadNotice message={notice.message} onClose={notice.close} />
    </>
  );
}
