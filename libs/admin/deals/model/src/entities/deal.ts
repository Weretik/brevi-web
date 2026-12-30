/** One deal in the list «Угоди» (BreviERP DEAL-001–DEAL-003): made in Brevi or imported from KeepinCRM. */
export interface DealSummary {
  id: string;
  title: string;
  /** Public id of the client in «Клієнти»; null when KeepinCRM's client was not found in Brevi. */
  customerId: string | null;
  customerName: string | null;
  /** The client's legal entity the deal was saved with (CP-004); null when not chosen. */
  legalEntityId: string | null;
  legalEntityName: string | null;
  /** The Brevi employee responsible (DEAL-003); null for a KeepinCRM name that matched no one. */
  responsibleUserId: number | null;
  responsibleName: string | null;
  funnelName: string | null;
  stageName: string | null;
  total: number;
  currency: string;
  /** Retro bonus in the deal's currency (DEAL-003 D1). */
  retroBonus: number;
  /** The sum the manager's salary is counted from: the total without the retro bonus. */
  salaryBase: number;
  result: string | null;
  openedAt: string;
  closedAt: string | null;
  /** «Дата передоплати» (DEAL-004, `yyyy-mm-dd`); null while the deal is not a sale yet. */
  prepaidOn: string | null;
  /** Set for a deal imported from KeepinCRM; null for a deal made in Brevi. */
  keepinCrmAgreementId: number | null;
}

/** One line of a deal, in its order. */
export interface DealLine {
  position: number;
  title: string;
  sku: string | null;
  quantity: number;
  price: number;
  total: number;
}

/** A deal with every field and its lines (R-08 of the backend). */
export interface DealDetail extends DealSummary {
  legalEntityTaxCode: string | null;
  comment: string | null;
  keepinCrmUpdatedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Sent back with «Зберегти»; a stale one is 409 (DEAL-002 R-03). */
  version: number;
  /** An imported deal changed in Brevi: «Оновити з KeepinCRM» no longer overwrites it. */
  changedInBrevi: boolean;
  lines: DealLine[];
}

/** An employee of the «Відповідальний» list: an active manager or admin of Brevi. */
export interface DealResponsibleOption {
  id: number;
  name: string;
}

/** What the form and the stage filter offer (DEAL-003 R-05): employees, funnels in use, «Етапи угод». */
export interface DealOptions {
  responsibles: DealResponsibleOption[];
  funnelNames: string[];
  stageNames: string[];
}

/** Records of one kind linked to a deal, for the warning before «Видалити» (DEAL-003 R-08). */
export interface DealLink {
  kind: string;
  label: string;
  count: number;
}

/** A line as the form sends it: the server counts its sum as quantity × price. */
export interface DealLineInput {
  title: string;
  sku: string | null;
  quantity: number;
  price: number;
}

/** What «Нова угода» and «Зберегти» send (DEAL-002, DEAL-003); no dates mean now (new) or the saved ones. */
export interface DealInput {
  title: string;
  customerId: string | null;
  legalEntityId: string | null;
  responsibleUserId: number | null;
  funnelName: string | null;
  stageName: string | null;
  total: number;
  currency: string;
  retroBonus: number;
  comment: string | null;
  result: string | null;
  openedAt: string | null;
  closedAt: string | null;
  prepaidOn: string | null;
  lines: DealLineInput[];
}

export interface DealsPage {
  items: DealSummary[];
  page: number;
  pageSize: number;
  total: number;
  /** Every deal of the filter, not only the page, by currency. */
  totals: DealCurrencyTotal[];
}

/** How many deals of the filter are in a currency and their sum in full, retro bonus included. */
export interface DealCurrencyTotal {
  currency: string;
  count: number;
  amount: number;
}

/** The request of one page of deals; an absent value does not filter. */
export interface DealsQuery {
  page: number;
  pageSize: number;
  search?: string;
  stage?: string;
  customerId?: string;
  /** The responsible employee's id. */
  responsibleUserId?: number;
  /** `YYYY-MM-DD`, Kyiv days, both included. */
  openedFrom?: string;
  openedTo?: string;
}

/** What «Оновити з KeepinCRM» did. */
export interface DealsImportResult {
  received: number;
  added: number;
  updated: number;
  unchanged: number;
  customerNotFound: number;
  /** Deals changed in Brevi: left as they are. */
  changedInBrevi: number;
  /** Deals deleted in Brevi: they stay deleted. */
  deletedInBrevi: number;
  skipped: string[];
}
