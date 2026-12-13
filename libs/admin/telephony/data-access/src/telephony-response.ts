import { toCallDirection, toCallOutcome } from '@admin/telephony/model';

import type { components } from '@admin/shared/contracts';
import type {
  CustomerCall,
  CustomerCallsPage,
  InternalLines,
  TelephonyStaffMember,
  TelephonyStatus,
} from '@admin/telephony/model';

type Schemas = components['schemas'];

const mapCall = (value: Schemas['CustomerCallDto']): CustomerCall => ({
  id: value.id,
  startedAt: value.startedAt,
  direction: toCallDirection(value.direction),
  missed: value.missed,
  outcome: toCallOutcome(value.outcome),
  externalNumber: value.externalNumber,
  internalNumber: value.internalNumber ?? null,
  managerName: value.managerName ?? null,
  waitSeconds: value.waitSeconds,
  talkSeconds: value.talkSeconds,
  hasRecording: value.hasRecording,
});

export const mapCustomerCalls = (value: Schemas['CustomerCallsDto']): CustomerCallsPage => ({
  items: value.items.map(mapCall),
  page: value.page,
  pageSize: value.pageSize,
  total: value.total,
  connected: value.connected,
  hasPhones: value.hasPhones,
});

export const mapRecordingUrl = (value: Schemas['CallRecordingDto']): string => value.url;

export const mapTelephonyStatus = (value: Schemas['TelephonyStatusDto']): TelephonyStatus => ({
  apiConfigured: value.apiConfigured,
  webhookConfigured: value.webhookConfigured,
  recentUntil: value.recentUntil ?? null,
  historyReachedAt: value.historyReachedAt ?? null,
  historyComplete: value.historyComplete,
  lastRunAt: value.lastRunAt ?? null,
  lastError: value.lastError ?? null,
  callCount: value.callCount,
});

export const mapInternalLines = (value: Schemas['InternalLinesDto']): InternalLines => ({
  lines: value.lines.map((line) => ({ ...line, binotelName: line.binotelName ?? null })),
  unassigned: value.unassigned.map((line) => ({ ...line, binotelName: line.binotelName ?? null })),
});

export const mapTelephonyStaff = (value: Schemas['TelephonyStaffDto'][]): TelephonyStaffMember[] =>
  value.map(({ id, name }) => ({ id, name }));
