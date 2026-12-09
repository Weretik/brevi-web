import { siteRequestStatusLabels, siteRequestStatusTones } from '@admin/leads/model';

import { LeadTonePill } from './lead-tone-pill';

import type { SiteRequestStatus } from '@admin/leads/model';

export function SiteRequestStatusPill({ status }: { status: SiteRequestStatus }) {
  return (
    <LeadTonePill tone={siteRequestStatusTones[status]}>
      {siteRequestStatusLabels[status]}
    </LeadTonePill>
  );
}
