/** One deal in the list «Угоди» (BreviERP DEAL-001, DEAL-002): made in Brevi or imported from KeepinCRM. */
export interface DealSummary {
  id: string;
  title: string;
  /** Public id of the client in «Клієнти»; null when KeepinCRM's client was not found in Brevi. */
  customerId: string | null;
  customerName: string | null;
  responsibleName: string | null;
  funnelName: string | null;
  stageName: string | null;
  total: number;
  currency: string;
  result: string | null;
  openedAt: string;
  closedAt: string | null;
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

/** Names already used in deals: suggestions of the form and the stage filter. */
export interface DealOptions {
  responsibleNames: string[];
  funnelNames: string[];
  stageNames: string[];
}

/** A line as the form sends it: the server counts its sum as quantity × price. */
export interface DealLineInput {
  title: string;
  sku: string | null;
  quantity: number;
  price: number;
}

/** What «Нова угода» and «Зберегти» send (DEAL-002); no dates mean now (new) or the saved ones. */
export interface DealInput {
  title: string;
  customerId: string | null;
  responsibleName: string | null;
  funnelName: string | null;
  stageName: string | null;
  total: number;
  currency: string;
  comment: string | null;
  result: string | null;
  openedAt: string | null;
  closedAt: string | null;
  lines: DealLineInput[];
}

export interface DealsPage {
  items: DealSummary[];
  page: number;
  pageSize: number;
  total: number;
}

/** The request of one page of deals; an absent value does not filter. */
export interface DealsQuery {
  page: number;
  pageSize: number;
  search?: string;
  stage?: string;
  customerId?: string;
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
  skipped: string[];
}
