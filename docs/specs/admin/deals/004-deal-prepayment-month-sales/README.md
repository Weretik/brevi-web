# Admin «Угоди» and «Робочий стіл»: prepayment date and month sales

**Status:** implemented 2026-12-30 (branch `feat/manager-payroll-monthly-sales`). **Backend:** BreviERP [DEAL-004](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/deals/004-deal-prepayment-month-sales/README.md) (same branch name). **Source:** client corrections 78 and 79 with the answers of 2026-12-29; the owner's decision of 2026-12-28: no new module, a block on «Робочий стіл» with clear, short charts.

## Decisions

- **«Дата передоплати»** is a field of the deal form beside «Відкрита» and a line of the card's «Дати». Without it a deal is not a sale and gives no salary; the field says so. A day in the future is refused.
- **The month of a sale is the opening date.** The first prepayment date typed into a deal moves «Відкрита» to the same day, in front of the person, also while the day is still being typed. «Відкрита» can then be changed by hand to any month, and a later change of the prepayment moves nothing. When the two dates are in different months, the field names the month the sale is counted in.
- **«Продажі за місяць»** stands on «Головне» and «Продажі» for everyone with «Бачить» on `deals`: every manager sees everyone's sales. One request (`getMonthSales`) gives the year by months, the managers and the deals of the month.
- **View (variant Б, «місяць до місяця»):** twelve bars of the chosen year, split by manager; a press opens a month. On the right the net sum of the month, the number of deals, and each manager's sum and number, which is also the legend. Under them the list: дата, угода (opens the deal), клієнт, менеджер, етап, чиста сума. No other metrics.
- **Filters:** «Усі» or one manager, and the month (arrows or a bar); the current month at first. The manager filter works in the browser; the big sum and the number are counted from the rows of the list.
- **Color:** a manager keeps one color in every month and filter; the colors are the new theme palette `chart`, checked for color blindness in both themes. The figures are also in text, so color is never the only sign.
- Deals of the month without a prepayment date are counted in one line under the list, so a missing sale can be explained.

## Scenarios

- **SC-01** Edit a deal, type «Дата передоплати» 03.12: «Відкрита» becomes 03.12; change it to 30.11: the field says the sale is counted in November; «Зберегти» sends both.
- **SC-02** The prepayment is cleared before saving: the saved opening date comes back.
- **SC-03** The desk shows this month; press «Настя»: only her deals, sum and bars.
- **SC-04** Press a bar: that month opens; the arrows go over the year.
- **SC-05** Without «Угоди» there is no block and no request.
- **SC-06** A deal is saved, deleted or imported: the block is read again.

## Structure

- Deals model: `entities/month-sales.ts`, `forms/deal-prepayment.ts` (`markPrepaid`, `prepaymentMonthHint`); data access: `getMonthSales`, `month-sales-response.ts`; feature: the field in `form/deal-stage-fields.tsx`, the line in `card/deal-facts.tsx`.
- Dashboard: `components/month-sales/` (card, controls, chart, totals, table), `hooks/use-month-sales.ts`, `model/desk-views/month-sales-view.ts` (filter, colors, scale), `model/desks/sales-money.ts`.
- Shared: `@admin/shared/ui` `months/` (`MonthStepper`, month names); the theme palette `chart` in `apps/admin-react/src/app/theme/palette.ts`.

## Tests

`deal-prepayment.test.ts` (SC-01, SC-02), `deals-page.component.test.tsx` (SC-01), `month-sales-response.unit.test.ts`, `month-sales-view.unit.test.ts` (SC-03), `sales-money.unit.test.ts`, `dashboard-page.test.tsx` (SC-03–SC-05), `month-stepper.component.test.tsx`.

The audit is in [MPAY-001](../../manager-payroll/001-manager-payroll/README.md#audit-2026-12-30), one for both parts.
