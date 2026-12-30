# Admin «Зарплата менеджерів»

**Status:** implemented 2026-12-30 (branch `feat/manager-payroll-monthly-sales`). **Backend:** BreviERP [MPAY-001](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/manager-payroll/001-manager-payroll/README.md) (same branch name), whose rules R-01–R-12 this page shows. **Source:** client correction 78 with the answers of 2026-12-29; the owner's decisions of 2026-12-28 (own page in the CRM section, the director only, the workshop payroll untouched) and 2026-12-30 (the payout is marked in the report, the expense goes to «Бухгалтерія» by itself). **Depends on:** [deal prepayment and month sales](../../deals/004-deal-prepayment-month-sales/README.md).

## Decisions

- **Page** `/crm/manager-payroll`, «Менеджер сервісу → Зарплата менеджерів», page `manager-payroll` of «Права доступу». No role has it by default: only the director.
- **Month** in the URL (`?month=`), the current Kyiv month without it; arrows change it.
- **Report:** «Нараховано», «Виплачено», «До виплати»; one row per manager with сума продажів, база (with the retro bonus taken off), відсоток, фіксована частина (days worked of working days), нараховано and виплата. A row opens its deals: дата, угода (opens the deal), клієнт, передоплата, сума, ретробонус, база, нарахування. All sums come from the server.
- **«Не враховано»:** the other deals of the month with the reason, folded at first, because until prepayment dates are filled in it holds most deals.
- **«Виплатити»** (right «Створювати») opens a side panel with the calculation, the day, the account and the category of the expense. It sends the sum the person sees; when deals have changed since, the server's text is shown and the month refreshes. One `requestId` per attempt. After it the panel only shows the paid salary.
- **After a payout** the row shows the sum, the day and who marked it. Only a problem of the expense is marked: still being written (the page asks again every 20 s) or voided in «Бухгалтерія». «Скасувати виплату» (right «Видаляти») asks first.
- **«Робочі дні»** and **«Ставки»** (right «Редагувати») are side panels. Days: working days of the month and the days each manager worked, empty for the whole month; a paid manager is locked. Rates: the percent and the fixed part for everyone from a month on, with the history.

## Scenarios

- **SC-01** 100 000 with 10 000 retro bonus: база 90 000, 4 % 3 600, повний місяць 5 600; the row opens the deal.
- **SC-02** A deal without a prepayment is under «Не враховано» with the reason.
- **SC-03** 10 of 20 days: «Робочі дні» sends 10 for that manager and nothing for the paid one.
- **SC-06, SC-07** A refused or lost payout is retried with the same `requestId`; the server's text is shown.
- **SC-09** «Скасувати виплату» after a question.
- **SC-10** New rates from January; the history shows the old ones.
- **SC-11** With «Бачить» only there is no button; a Manager or Admin has no menu item by default.

## Structure

`libs/admin/manager-payroll/{model,data-access,feature}` (tags `domain:manager-payroll`); files in the [feature card](../../../../features/admin/manager-payroll.md). The month report carries the tag of the deal lists, so a saved deal refreshes it.

## Tests

`model/src/forms/forms.unit.test.ts`, `data-access/src/manager-payroll-response.unit.test.ts`, `feature/src/pages/manager-payroll-page.component.test.tsx` (SC-01–SC-03, SC-06, SC-07, SC-09–SC-11), `navigation-config.unit.test.ts` (the menu by role).

## Audit 2026-12-30

One audit of this page, the prepayment date and «Продажі за місяць», against the standards index.

- Layers: domain models import no React or transport; data access maps every contract type; features reach other domains only through their public packages. The new library has its own tags and targets.
- Folders hold at most six production files and no shared helper folders; new components are under 150 lines, `npm run architecture:structure` has no new deviation.
- Rights: menu, route and each button follow `manager-payroll`; the block follows `deals`; a request the person may not make is not sent.
- Every mutation has a pending lock; the payout carries one `requestId` per attempt; days, rates and the cancel are repeatable on the server.
- Panels stay open after a save. Loading, empty and error states exist. Checked in the browser with sample data in the light and dark theme and at 390 and 1440 px.
- Found and fixed: the request names `getPayrollMonth` and others were already taken by the workshop payroll in the common admin API, so the page asked the wrong address; they now say «Manager», and no name repeats across the admin. Gridlines ignored the theme color; month names ran together on a phone.
- Not verified: the page against a running backend with real data, and the November sheet of the client (no access).
