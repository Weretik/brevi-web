import type { operations } from '@admin/shared/contracts';

export type SupplierKeepinSyncResponse =
  operations['syncCounterpartySuppliersFromKeepinCrm']['responses'][200]['content']['application/json'];
