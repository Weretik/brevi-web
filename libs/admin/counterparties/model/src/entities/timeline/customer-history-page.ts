import type { CustomerChange } from './customer-change';

export interface CustomerHistoryPage {
  readonly items: readonly CustomerChange[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}
