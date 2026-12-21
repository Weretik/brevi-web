import type { LegalEntity } from './legal-entity';

/** Another name of the client («Папір»): only for the search, it never stands in a document. */
export interface CustomerAlias {
  readonly id: string;
  readonly name: string;
}

/** «Юридичні особи та назви» of a client card (CP-004), the primary entity first. */
export interface CustomerNames {
  readonly legalEntities: readonly LegalEntity[];
  readonly aliases: readonly CustomerAlias[];
}
