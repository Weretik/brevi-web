import { mapLeadSummary } from './lead.mapper';

import type { LeadMyDay, MyDay, MyDayTask, MyDayTaskGroup } from '@admin/leads/model';
import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

export const mapMyDayTask = (value: Schemas['MyDayTaskResponse']): MyDayTask => ({
  id: value.id,
  number: value.number,
  title: value.title,
  description: value.description ?? null,
  status: value.status as MyDayTask['status'],
  group: value.group as MyDayTaskGroup,
  isUrgent: value.isUrgent,
  isOverdue: value.isOverdue,
  dueAt: value.dueAt,
  authorName: value.author.name,
  customerPublicId: value.customerPublicId ?? null,
  customerName: value.customerName ?? null,
  leadId: value.leadId ?? null,
  leadCompany: value.leadCompany ?? null,
  version: value.version,
});

export const mapMyDay = (value: Schemas['MyDayResponse']): MyDay => ({
  leads: value.leads.map(mapLeadSummary),
  tasks: value.tasks.map(mapMyDayTask),
  overdueTasks: value.overdueTasks.map(mapMyDayTask),
  freeLeads: value.freeLeads,
  overdue: value.overdue,
  callsToday: value.callsToday,
  at: value.at,
});

export const mapLeadMyDay = (value: Schemas['LeadMyDayResponse']): LeadMyDay => ({
  queue: value.queue.map(mapLeadSummary),
  later: value.later.map(mapLeadSummary),
  callsToday: value.callsToday,
  plannedToday: value.plannedToday,
  free: value.free,
});
