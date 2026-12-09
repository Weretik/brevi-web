import type { operations } from '@admin/shared/contracts';

export type SuppliersResponse =
  operations['getCounterpartySuppliers']['responses'][200]['content']['application/json'];
