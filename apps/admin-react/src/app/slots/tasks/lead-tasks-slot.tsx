import { LeadTasks } from '@admin/tasks/feature';

import { useCardTaskAccess } from './use-task-viewer';

import type { LeadDetail } from '@admin/leads/model';

/** The tasks of a lead inside its card: hidden when the person may neither see nor add them. */
export function LeadTasksSlot({ lead }: { lead: LeadDetail }) {
  const access = useCardTaskAccess();
  if (!access.canSee && !access.canAdd && !access.canGive) return null;
  return (
    <LeadTasks
      key={lead.id}
      leadId={lead.id}
      company={lead.company}
      ownerUserId={lead.owner?.userId ?? null}
      access={access}
    />
  );
}
