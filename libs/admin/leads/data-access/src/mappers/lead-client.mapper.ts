import { mapLeadCall, mapLeadPerson } from './lead.mapper';

import type {
  CustomerLead,
  LeadClientMatches,
  LeadClientReason,
  LeadConversion,
  LeadSource,
} from '@admin/leads/model';
import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

export const mapLeadClientMatches = (
  value: Schemas['LeadClientMatchesResponse'],
): LeadClientMatches => ({
  items: value.items.map((x) => ({
    customerId: x.customerPublicId,
    name: x.name,
    taxCode: x.taxCode ?? null,
    responsibleName: x.responsibleName ?? null,
    active: x.active,
    isSame: x.isSame,
    reasons: x.reasons as LeadClientReason[],
  })),
  needsResponsible: value.needsResponsible,
  phones: value.phones,
  emails: value.emails,
});

export const toConvertLeadInput = (
  conversion: LeadConversion,
  version: number,
  requestId: string,
): Schemas['ConvertLeadInput'] => ({
  requestId,
  version,
  customerPublicId: conversion.customerId,
  taxCode: conversion.taxCode.trim() || null,
  responsibleUserId: conversion.responsibleUserId,
  confirmNew: conversion.confirmNew,
});

export const mapCustomerLeads = (
  value: Schemas['CustomerLeadResponse'][],
): readonly CustomerLead[] =>
  value.map((x) => ({
    id: x.id,
    company: x.company,
    source: x.source as LeadSource,
    owner: x.owner ? mapLeadPerson(x.owner) : null,
    convertedAt: x.convertedAt,
    convertedBy: mapLeadPerson(x.convertedBy),
    note: x.note ?? null,
    calls: x.calls.map(mapLeadCall),
  }));
