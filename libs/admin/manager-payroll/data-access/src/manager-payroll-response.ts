import type { PayoutOptions, PayrollMonth, PayrollRates } from '@admin/manager-payroll/model';
import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

const mapSalary = (value: Schemas['ManagerSalaryDto']): PayrollMonth['managers'][number] => ({
  userId: value.userId,
  name: value.name,
  workDays: value.workDays,
  workedDays: value.workedDays,
  commissionPercent: value.commissionPercent,
  fixedAmount: value.fixedAmount,
  salesTotal: value.salesTotal,
  retroBonusTotal: value.retroBonusTotal,
  base: value.base,
  commission: value.commission,
  fixedPart: value.fixedPart,
  accrued: value.accrued,
  payout: value.payout && {
    id: value.payout.id,
    paidOn: value.payout.paidOn,
    paidAt: value.payout.paidAt,
    paidBy: value.payout.paidBy,
    amount: value.payout.amount,
    expense: value.payout.expense,
  },
  deals: value.deals.map((deal) => ({
    dealId: deal.dealId,
    title: deal.title,
    customerName: deal.customerName ?? null,
    openedOn: deal.openedOn,
    prepaidOn: deal.prepaidOn,
    total: deal.total,
    retroBonus: deal.retroBonus,
    base: deal.base,
    accrual: deal.accrual,
  })),
});

export const mapPayrollMonth = (value: Schemas['ManagerPayrollMonthDto']): PayrollMonth => ({
  month: value.month,
  workDays: value.workDays,
  commissionPercent: value.commissionPercent,
  fixedAmount: value.fixedAmount,
  accrued: value.accrued,
  paid: value.paid,
  toPay: value.toPay,
  managers: value.managers.map(mapSalary),
  leftOut: value.leftOut.map((deal) => ({
    dealId: deal.dealId,
    title: deal.title,
    customerName: deal.customerName ?? null,
    managerName: deal.managerName ?? null,
    openedOn: deal.openedOn,
    prepaidOn: deal.prepaidOn ?? null,
    base: deal.base,
    reason: deal.reason,
  })),
});

export const mapPayrollRates = (value: Schemas['ManagerPayrollRatesDto'][]): PayrollRates[] =>
  value.map((rates) => ({
    fromMonth: rates.fromMonth,
    commissionPercent: rates.commissionPercent,
    fixedAmount: rates.fixedAmount,
  }));

export const mapPayoutOptions = (value: Schemas['PayoutChoices']): PayoutOptions => ({
  earliestDate: value.earliestDate,
  accounts: value.accounts.map(({ id, name, openingDate }) => ({ id, name, openingDate })),
  categories: value.categories.map((category) => ({
    id: category.id,
    name: category.name,
    parentName: category.parentName ?? null,
  })),
});
