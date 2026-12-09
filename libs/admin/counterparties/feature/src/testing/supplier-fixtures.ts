/** A supplier row as BreviERP returns it; tests stub fetch with these. */
type ApiRow = Record<string, unknown>;

export function supplierRow(overrides: ApiRow = {}): ApiRow {
  return {
    id: 1,
    name: 'Атлас',
    link: null,
    contactPerson: null,
    phoneNumber: null,
    email: null,
    purchaseCategories: null,
    tags: null,
    isActive: true,
    notes: null,
    keepinCrmId: null,
    keepinSyncedAt: null,
    ...overrides,
  };
}
