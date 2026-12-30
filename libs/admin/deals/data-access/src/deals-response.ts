import type {
  DealDetail,
  DealLine,
  DealLink,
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
  legalEntityId: value.legalEntityId ?? null,
  legalEntityName: value.legalEntityName ?? null,
  responsibleUserId: value.responsibleUserId ?? null,
  responsibleName: value.responsibleName ?? null,
  funnelName: value.funnelName ?? null,
  stageName: value.stageName ?? null,
  total: value.total,
  currency: value.currency,
  retroBonus: value.retroBonus,
  salaryBase: value.salaryBase,
  result: value.result ?? null,
  openedAt: value.openedAt,
  closedAt: value.closedAt ?? null,
  prepaidOn: value.prepaidOn ?? null,
  keepinCrmAgreementId: value.keepinCrmAgreementId ?? null,
});

export const mapDealsPage = (value: Schemas['DealsPageDto']): DealsPage => ({
  items: value.items.map(mapDealSummary),
  page: value.page,
  pageSize: value.pageSize,
  total: value.total,
  totals: value.totals.map((total) => ({
    currency: total.currency,
    count: total.count,
    amount: total.amount,
  })),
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
  legalEntityTaxCode: value.legalEntityTaxCode ?? null,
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
  deletedInBrevi: value.deletedInBrevi,
  skipped: [...value.skipped],
});

export const mapDealOptions = (value: Schemas['DealOptionsDto']): DealOptions => ({
  responsibles: value.responsibles.map((item) => ({ id: item.id, name: item.name })),
  funnelNames: [...value.funnelNames],
  stageNames: [...value.stageNames],
});

export const mapDealLinks = (value: Schemas['DealLinkCount'][]): DealLink[] =>
  value.map((item) => ({ kind: item.kind, label: item.label, count: item.count }));

export const mapDealStages = (value: Schemas['DealStagesDto']): string[] => [...value.names];
