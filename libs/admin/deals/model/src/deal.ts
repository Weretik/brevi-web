/** One deal in the list «Угоди» (BreviERP DEAL-001): read only, imported from KeepinCRM. */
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
  keepinCrmAgreementId: number | null;
}

/** One line of a deal, in KeepinCRM's order. */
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
  lines: DealLine[];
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
  skipped: string[];
}
