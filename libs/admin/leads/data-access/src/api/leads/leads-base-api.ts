import { adminApi } from '@admin/shared/api-client';

/**
 * `LeadList` covers «Мій день», «Ліди» and the statistics; one lead is `Lead`; the call results and
 * categories of «Довідники» are `LeadReference`. A call also changes «Мої завдання» (`ManagerTaskList`).
 * «Заявки з сайту» (LEAD-002) are `SiteRequestList`. A lead turned into a client (LEAD-003) changes the client cards
 * (`Customer`), which also show their former leads.
 */
export const leadsBaseApi = adminApi.enhanceEndpoints({
  addTagTypes: [
    'Lead',
    'LeadList',
    'LeadReference',
    'ManagerTaskList',
    'SiteRequestList',
    'Customer',
  ],
});
