import { describe, expect, it } from 'vitest';

import { toCreateLeadInput, toCreateOwnTaskInput } from './lead-input.mapper';
import { mapLeadSummary } from './lead.mapper';
import { mapMyDay } from './my-day.mapper';

import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

const lead: Schemas['LeadSummaryResponse'] = {
  id: 1,
  sourceId: null,
  company: 'ТОВ Склад',
  category: null,
  region: 'Київ',
  industry: null,
  callReason: null,
  stage: 'InWork',
  owner: { userId: 5, name: 'Анастасія' },
  lastResultName: 'Передзвонити',
  lastCallAt: null,
  nextContactAt: null,
  isOverdue: false,
  callCount: 1,
  addedOn: null,
  inSheet: false,
  version: 2,
  source: 'Manual',
  lastOutcome: 'Callback',
  lastComment: 'після обіду',
  contacts: '+380 67 000 00 00',
  email: null,
  whomToCall: 'Бухгалтер',
  isConverted: false,
};

describe('my day mappers', () => {
  it('reads the source, the last result and the contacts of a lead', () => {
    expect(mapLeadSummary(lead)).toMatchObject({
      sourceId: null,
      source: 'Manual',
      lastOutcome: 'Callback',
      lastComment: 'після обіду',
      contacts: '+380 67 000 00 00',
      whomToCall: 'Бухгалтер',
    });
  });

  it('maps leads, tasks with their group and the counts', () => {
    const day = mapMyDay({
      leads: [lead],
      tasks: [
        {
          id: 9,
          number: 'З-9',
          title: 'Надіслати КП',
          description: null,
          status: 'New',
          lane: 'Active',
          group: 'Crm',
          isUrgent: false,
          isOverdue: true,
          dueAt: '2026-12-09T08:00:00Z',
          author: { userId: 1, name: 'Віталій' },
          customerPublicId: 'c1',
          customerName: 'ТОВ Клієнт',
          leadId: null,
          leadCompany: null,
          stepsTotal: 0,
          stepsDone: 0,
          version: 4,
        },
      ],
      overdueTasks: [],
      freeLeads: 12,
      overdue: 1,
      callsToday: 3,
      at: '2026-12-09T08:00:00Z',
    });
    expect(day.leads).toHaveLength(1);
    expect(day.tasks[0]).toMatchObject({
      group: 'Crm',
      authorName: 'Віталій',
      customerPublicId: 'c1',
    });
    expect(day).toMatchObject({ freeLeads: 12, overdue: 1, callsToday: 3 });
  });

  it('sends a new lead with trimmed text and the request id', () => {
    const body = toCreateLeadInput(
      {
        company: ' ТОВ Склад ',
        phone: '0670000000',
        email: ' ',
        region: 'Київ',
        industry: '',
        whomToCall: '',
        comment: '',
        takeForMe: true,
      },
      'id-1',
    );
    expect(body).toEqual({
      requestId: 'id-1',
      company: 'ТОВ Склад',
      phone: '0670000000',
      email: null,
      region: 'Київ',
      industry: null,
      whomToCall: null,
      comment: null,
      takeForMe: true,
    });
  });

  it('dates an own reminder at 18:00 of the chosen day', () => {
    const body = toCreateOwnTaskInput(
      { title: ' Подзвонити ', date: '2026-12-10' },
      new Date(2026, 11, 9, 10),
    );
    expect(body).toEqual({
      title: 'Подзвонити',
      dueAt: new Date(2026, 11, 10, 18).toISOString(),
      description: null,
    });
  });
});
