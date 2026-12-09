import type { ExternalIdentity } from '../entities/parties/external-identity';

export interface CustomerDraft {
  kind: 'organization' | 'person';
  displayName: string;
  legalName: string;
  taxIdentity: string;
  active: boolean;
  externalIdentities: readonly ExternalIdentity[];
}
