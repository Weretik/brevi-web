import type {
  DealDetail,
  DealLine,
  DealOptions,
  DealsImportResult,
  DealsPage,
  DealSummary,
} from '@admin/deals/model';
import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

export const mapDealSummary = (value: Schemas['DealSummaryDto']): DealSummary => ({
  id: value.id,
  title: value.title,
  customerId: value.customerId ?? null,
  customerName: value.customerName ?? null,
  responsibleName: value.responsibleName ?? null,
  funnelName: value.funnelName ?? null,
  stageName: value.stageName ?? null,
  total: value.total,
  currency: value.currency,
  result: value.result ?? null,
  openedAt: value.openedAt,
  closedAt: value.closedAt ?? null,
  keepinCrmAgreementId: value.keepinCrmAgreementId ?? null,
});

export const mapDealsPage = (value: Schemas['DealsPageDto']): DealsPage => ({
  items: value.items.map(mapDealSummary),
  page: value.page,
  pageSize: value.pageSize,
  total: value.total,
});

const mapDealLine = (value: Schemas['DealLineDto']): DealLine => ({
  position: value.position,
  title: value.title,
  sku: value.sku ?? null,
  quantity: value.quantity,
  price: value.price,
  total: value.total,
});

export const mapDealDetail = (value: Schemas['DealDetailDto']): DealDetail => ({
  ...mapDealSummary(value),
  comment: value.comment ?? null,
  keepinCrmUpdatedAt: value.keepinCrmUpdatedAt ?? null,
  createdAt: value.createdAt,
  updatedAt: value.updatedAt,
  version: value.version,
  changedInBrevi: value.changedInBrevi,
  lines: [...value.lines].sort((a, b) => a.position - b.position).map(mapDealLine),
});

export const mapDealsImportResult = (
  value: Schemas['ImportDealsFromKeepinCrmResponse'],
): DealsImportResult => ({
  received: value.received,
  added: value.added,
  updated: value.updated,
  unchanged: value.unchanged,
  customerNotFound: value.customerNotFound,
  changedInBrevi: value.changedInBrevi,
  skipped: [...value.skipped],
});

export const mapDealOptions = (value: Schemas['DealOptionsDto']): DealOptions => ({
  responsibleNames: [...value.responsibleNames],
  funnelNames: [...value.funnelNames],
  stageNames: [...value.stageNames],
});
