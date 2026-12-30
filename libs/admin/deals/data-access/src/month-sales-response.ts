import type { MonthSales } from '@admin/deals/model';
import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

export const mapMonthSales = (value: Schemas['MonthSalesDto']): MonthSales => ({
  month: value.month,
  total: value.total,
  count: value.count,
  withoutPrepayment: value.withoutPrepayment,
  managers: value.managers.map((manager) => ({
    userId: manager.userId ?? null,
    name: manager.name,
    total: manager.total,
    count: manager.count,
  })),
  months: value.months.map((month) => ({
    month: month.month,
    total: month.total,
    count: month.count,
    parts: month.parts.map((part) => ({
      userId: part.userId ?? null,
      total: part.total,
      count: part.count,
    })),
  })),
  sales: value.deals.map((deal) => ({
    dealId: deal.id,
    title: deal.title,
    openedOn: deal.openedOn,
    customerId: deal.customerId ?? null,
    customerName: deal.customerName ?? null,
    managerId: deal.responsibleUserId ?? null,
    managerName: deal.responsibleName ?? null,
    stageName: deal.stageName ?? null,
    amount: deal.amount,
  })),
});
