import type {
  LeadCall,
  LeadDetail,
  LeadOutcome,
  LeadPage,
  LeadPerson,
  LeadSource,
  LeadStage,
  LeadSummary,
} from '@admin/leads/model';
import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

export const mapLeadPerson = (value: Schemas['LeadPersonResponse']): LeadPerson => ({
  userId: value.userId,
  name: value.name,
});

/** The card response has the client itself instead of the `isConverted` sign of a row. */
type SummaryResponse = Omit<Schemas['LeadSummaryResponse'], 'isConverted'>;

const summary = (value: SummaryResponse): Omit<LeadSummary, 'isConverted'> => ({
  id: value.id,
  sourceId: value.sourceId ?? null,
  source: value.source as LeadSource,
  company: value.company,
  category: value.category ?? null,
  region: value.region ?? null,
  industry: value.industry ?? null,
  callReason: value.callReason ?? null,
  stage: value.stage as LeadStage,
  owner: value.owner ? mapLeadPerson(value.owner) : null,
  lastResultName: value.lastResultName ?? null,
  lastOutcome: (value.lastOutcome as LeadOutcome | null) ?? null,
  lastComment: value.lastComment ?? null,
  lastCallAt: value.lastCallAt ?? null,
  nextContactAt: value.nextContactAt ?? null,
  isOverdue: value.isOverdue,
  callCount: value.callCount,
  addedOn: value.addedOn ?? null,
  inSheet: value.inSheet,
  contacts: value.contacts ?? null,
  email: value.email ?? null,
  whomToCall: value.whomToCall ?? null,
  version: value.version,
});

export const mapLeadSummary = (value: Schemas['LeadSummaryResponse']): LeadSummary => ({
  ...summary(value),
  isConverted: value.isConverted,
});

export const mapLeadPage = (value: Schemas['LeadPageResponse']): LeadPage => ({
  items: value.items.map(mapLeadSummary),
  total: value.total,
  mine: value.mine,
  free: value.free,
  all: value.all,
});

export const mapLeadCall = (value: Schemas['LeadCallResponse']): LeadCall => ({
  id: value.id,
  by: mapLeadPerson(value.by),
  at: value.at,
  resultName: value.resultName,
  outcome: value.outcome as LeadOutcome,
  comment: value.comment ?? null,
  nextContactAt: value.nextContactAt ?? null,
});

export const mapLeadDetail = (value: Schemas['LeadDetailResponse']): LeadDetail => ({
  ...summary(value),
  isConverted: Boolean(value.client),
  client: value.client
    ? {
        customerId: value.client.customerPublicId,
        name: value.client.name,
        at: value.client.at,
        by: mapLeadPerson(value.client.by),
      }
    : null,
  categoryDescription: value.categoryDescription ?? null,
  scale: value.scale ?? null,
  signal: value.signal ?? null,
  signalDate: value.signalDate ?? null,
  factOrPlan: value.factOrPlan ?? null,
  signalUrl: value.signalUrl ?? null,
  volumeReason: value.volumeReason ?? null,
  offer: value.offer ?? null,
  website: value.website ?? null,
  tenderCheck: value.tenderCheck ?? null,
  reliability: value.reliability ?? null,
  sheetNotes: value.sheetNotes ?? null,
  note: value.note ?? null,
  takenAt: value.takenAt ?? null,
  openTaskId: value.openTaskId ?? null,
  calls: value.calls.map(mapLeadCall),
});

export const mapLeadManagers = (value: Schemas['LeadManagerResponse'][]): readonly LeadPerson[] =>
  value.map((x) => ({ userId: x.userId, name: x.name }));
