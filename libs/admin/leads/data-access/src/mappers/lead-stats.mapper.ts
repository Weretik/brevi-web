import { mapLeadPerson } from './lead.mapper';

import type {
  LeadCallResult,
  LeadCategory,
  LeadOutcome,
  LeadStats,
  LeadSyncResult,
  LeadSyncState,
} from '@admin/leads/model';
import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

const syncState = (value: Schemas['LeadSyncStateResponse']): LeadSyncState => ({
  lastRunAt: value.lastRunAt ?? null,
  lastSuccessAt: value.lastSuccessAt ?? null,
  rows: value.rows,
  error: value.error ?? null,
  warning: value.warning ?? null,
});

export const mapLeadCallResult = (value: Schemas['LeadCallResultResponse']): LeadCallResult => ({
  id: value.id,
  name: value.name,
  outcome: value.outcome as LeadOutcome,
  retryDays: value.retryDays ?? null,
  isActive: value.isActive,
  position: value.position,
});

export const mapLeadCallResults = (
  value: Schemas['LeadCallResultResponse'][],
): readonly LeadCallResult[] =>
  [...value].sort((a, b) => a.position - b.position || a.id - b.id).map(mapLeadCallResult);

export const mapLeadCategory = (value: Schemas['LeadCategoryResponse']): LeadCategory => ({
  code: value.code,
  description: value.description ?? null,
  leads: value.leads,
});

export const mapLeadCategories = (
  value: Schemas['LeadCategoryResponse'][],
): readonly LeadCategory[] => value.map(mapLeadCategory);

export const mapLeadStats = (value: Schemas['LeadStatsResponse']): LeadStats => ({
  from: value.from,
  to: value.to,
  total: value.total,
  free: value.free,
  inWork: value.inWork,
  offer: value.offer,
  clients: value.clients,
  closed: value.closed,
  overdue: value.overdue,
  callsInPeriod: value.callsInPeriod,
  addedInPeriod: value.addedInPeriod,
  managers: value.managers.map((x) => ({
    manager: mapLeadPerson(x.manager),
    inWork: x.inWork,
    calls: x.calls,
    reachedPercent: x.reachedPercent ?? null,
    offers: x.offers,
    clients: x.clients,
    overdue: x.overdue,
  })),
  results: value.results.map((x) => ({ name: x.name, count: x.count })),
  industries: value.industries.map((x) => ({
    industry: x.industry,
    categories: x.categories.map((c) => ({ name: c.name, count: c.count })),
    total: x.total,
  })),
  categories: [...value.categories],
  sync: value.sync ? syncState(value.sync) : null,
  keepinSync: value.keepinSync ? syncState(value.keepinSync) : null,
});

export const mapLeadSync = (value: Schemas['LeadSyncResponse']): LeadSyncResult => ({
  rows: value.rows,
  added: value.added,
  updated: value.updated,
  gone: value.gone,
  skipped: value.skipped,
  duplicates: value.duplicates,
  warning: value.warning ?? null,
  keepin: value.keepin
    ? {
        received: value.keepin.received,
        added: value.keepin.added,
        linked: value.keepin.linked,
        updated: value.keepin.updated,
        skipped: value.keepin.skipped,
        warning: value.keepin.warning ?? null,
        error: value.keepin.error ?? null,
      }
    : null,
});
