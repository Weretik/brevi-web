import type { ExternalIdentity } from '../entities/parties/external-identity';

export interface CustomerDraft {
  kind: 'organization' | 'person';
  displayName: string;
  legalName: string;
  taxIdentity: string;
  active: boolean;
  /** «Вид діяльності» (таблиця п.61). */
  activityType: string;
  /** «Кількість працівників»: a number or a range as written, such as «40–100» (п.62). */
  employeeCount: string;
  externalIdentities: readonly ExternalIdentity[];
}
