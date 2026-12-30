export type {
  DealCurrencyTotal,
  DealDetail,
  DealLine,
  DealInput,
  DealLineInput,
  DealLink,
  DealOptions,
  DealResponsibleOption,
  DealsImportResult,
  DealsPage,
  DealsQuery,
  DealSummary,
} from './entities/deal';
export {
  describeDealsImport,
  formatDealDate,
  formatDealMoney,
  formatDealQuantity,
  formatDealTime,
} from './entities/deal-format';
export {
  dealsPageSize,
  dealsQueryFromParams,
  dealsQueryIsFiltered,
  dealsQueryToParams,
  mergeDealStages,
} from './entities/deal-query';
export type {
  DealCustomerOption,
  DealFormErrors,
  DealFormLine,
  DealFormValues,
} from './forms/deal-form';
export {
  dealFormFromDetail,
  dealInputFromForm,
  emptyDealForm,
  validateDealForm,
} from './forms/deal-form';
export { markPrepaid, prepaymentMonthHint } from './forms/deal-prepayment';
export type { DealProductChoice } from './forms/deal-lines';
export { emptyDealLine, productDealLine } from './forms/deal-lines';
export { matchDealResponsible } from './forms/deal-responsible';
export {
  dealFormRetroBonus,
  dealFormSalaryBase,
  dealFormTotal,
  dealLineSum,
  parseDealNumber,
} from './forms/deal-sums';
export type {
  MonthSale,
  MonthSales,
  SalesManager,
  SalesMonth,
  SalesMonthPart,
} from './entities/month-sales';
export { dealResultLabel, dealResults } from './entities/deal-result';
