export type {
  DealDetail,
  DealLine,
  DealInput,
  DealLineInput,
  DealOptions,
  DealsImportResult,
  DealsPage,
  DealsQuery,
  DealSummary,
} from './deal';
export {
  describeDealsImport,
  formatDealDate,
  formatDealMoney,
  formatDealQuantity,
  formatDealTime,
} from './deal-format';
export {
  dealsPageSize,
  dealsQueryFromParams,
  dealsQueryIsFiltered,
  dealsQueryToParams,
  mergeDealStages,
} from './deal-query';
export type { DealCustomerOption, DealFormErrors, DealFormLine, DealFormValues } from './deal-form';
export {
  dealFormFromDetail,
  dealFormTotal,
  dealInputFromForm,
  dealLineSum,
  emptyDealForm,
  emptyDealLine,
  validateDealForm,
} from './deal-form';
export { dealResultLabel, dealResults } from './deal-result';
