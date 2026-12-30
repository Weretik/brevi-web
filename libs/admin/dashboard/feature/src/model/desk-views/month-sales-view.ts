import type { MonthSale, MonthSales } from '@admin/deals/model';

/** Theme paths of the chart series; a manager keeps one color in every month and filter. */
const seriesColors = ['chart.first', 'chart.second', 'chart.third', 'chart.fourth'] as const;
const otherColor = 'chart.other';

/** «Усі», or one line of managers; null is «без відповідального». */
export type ManagerFilter = 'all' | number | null;

export interface SalesManagerLine {
  id: number | null;
  name: string;
  total: number;
  count: number;
  color: string;
  /** Outside the chosen filter: shown dimmed. */
  dimmed: boolean;
}

export interface SalesBarPart {
  id: number | null;
  name: string;
  color: string;
  total: number;
}

export interface SalesBar {
  /** `yyyy-mm`. */
  month: string;
  total: number;
  count: number;
  parts: SalesBarPart[];
}

export interface MonthSalesView {
  total: number;
  count: number;
  managers: SalesManagerLine[];
  bars: SalesBar[];
  /** The round top of the chart scale. */
  scale: number;
  sales: MonthSale[];
}

const scaleSteps = [1, 1.5, 2, 3, 4, 5, 6, 8, 10];

/** The smallest round top (1, 1.5, 2, 3 … × 10ⁿ) that the tallest bar fits under. */
export function roundScale(highest: number): number {
  if (highest <= 0) return 1000;
  const power = 10 ** Math.floor(Math.log10(highest));
  return scaleSteps.map((step) => step * power).find((step) => step >= highest) ?? highest;
}

const sum = (values: readonly { amount: number }[]) =>
  values.reduce((total, { amount }) => total + amount, 0);

/**
 * «Продажі за місяць» (DEAL-004 R-05) under a manager filter: the big sum and count come from the
 * same rows as the list; the bars keep only the chosen manager.
 */
export function monthSalesView(data: MonthSales, filter: ManagerFilter): MonthSalesView {
  const chosen = (id: number | null) => filter === 'all' || filter === id;
  const ids = data.managers
    .flatMap(({ userId }) => (userId === null ? [] : [userId]))
    .sort((a, b) => a - b);
  const colorOf = (id: number | null) =>
    (id === null ? undefined : seriesColors[ids.indexOf(id)]) ?? otherColor;
  const names = new Map(data.managers.map((manager) => [manager.userId, manager.name]));
  const order = data.managers.map((manager) => manager.userId);

  const sales = data.sales.filter((sale) => chosen(sale.managerId));
  const bars = data.months.map((month) => {
    const parts = month.parts
      .filter((part) => chosen(part.userId))
      .sort((a, b) => order.indexOf(a.userId) - order.indexOf(b.userId));
    return {
      month: month.month,
      total: parts.reduce((total, part) => total + part.total, 0),
      count: parts.reduce((count, part) => count + part.count, 0),
      parts: parts.map((part) => ({
        id: part.userId,
        name: names.get(part.userId) ?? '—',
        color: colorOf(part.userId),
        total: part.total,
      })),
    };
  });

  return {
    total: sum(sales),
    count: sales.length,
    managers: data.managers.map((manager) => ({
      id: manager.userId,
      name: manager.name,
      total: manager.total,
      count: manager.count,
      color: colorOf(manager.userId),
      dimmed: !chosen(manager.userId),
    })),
    bars,
    scale: roundScale(Math.max(...bars.map((bar) => bar.total), 0)),
    sales,
  };
}
