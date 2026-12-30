# Admin: Зарплата менеджерів

**Status:** implemented 2026-12-30. Requirements: [001](../../specs/admin/manager-payroll/001-manager-payroll/README.md); backend rules: BreviERP MPAY-001. Contract: the [OpenAPI snapshot](../../contracts/openapi/openapi.json) (`getManagerPayrollMonth`, `setManagerPayrollDays`, `getManagerPayrollRates`, `setManagerPayrollRates`, `getManagerPayoutOptions`, `createManagerPayout`, `cancelManagerPayout`).

`/crm/manager-payroll` («Менеджер сервісу → Зарплата менеджерів») is the page `manager-payroll` of «Права доступу»: «Бачить» the report, «Створювати» payouts, «Редагувати» days and rates, «Видаляти» a payout. No role has it by default; the Director always does. The workshop payroll («Швейний цех → Заробітна плата») is another feature.

- **Report of a month** (`?month=`): accrued, paid, to pay; per manager the sales, the base without the retro bonus, the percent, the fixed part by days worked, the accrued sum and the payout. A row opens the deals it is counted from: deals with a [prepayment date](deals.md), by the opening date.
- **«Не враховано»:** the other deals of the month with the reason.
- **«Виплатити»:** the day, account and category; the salary freezes with its deals and one expense goes to «Бухгалтерія». «Скасувати виплату» removes it and voids the expense.
- **«Робочі дні»**, **«Ставки»:** days of the month and per manager; the percent and the fixed part from a month on.

## Structure diagram

```mermaid
flowchart LR
  App[admin-react: menu, route in RequirePageAccess] --> Feature[manager-payroll feature: page, table, side panels]
  Feature --> Model[manager-payroll model: report, forms, formats]
  Feature --> DA[manager-payroll data-access: RTK Query]
  DA --> Backend[BreviERP /api/manager-payroll]
  Deals[deals data-access: a saved deal] -. refreshes the month .-> DA
```

## Code structure

```text
libs/admin/manager-payroll/
├── model/src/entities/        # payroll-month (report, payout, left out), payroll-settings (rates, days, payout choices), payroll-format
├── model/src/forms/           # days, rates and payout forms: values, checks, request; form-number
├── data-access/src/           # manager-payroll-api (queries, mutations, tags), manager-payroll-response (contract → model)
└── feature/src/
    ├── pages/                 # the page and its controller (month in the URL, open panel, expense polling)
    ├── components/month/      # table, row, deals of a row, payout cell, «Не враховано», deal link
    ├── components/payout/     # «Виплатити» panel with its hook and fields; «Скасувати виплату» dialog with its hook
    └── components/settings/   # «Робочі дні» and «Ставки» panels with their hooks
libs/admin/shared/ui/src/months/   # MonthStepper and month names, shared with «Продажі за місяць»
apps/admin-react/src/app/router/{navigation/legacy-menu-work.ts,routes/admin-route-definitions.tsx}   # menu item, route
```

## Tests

`npx nx test admin-manager-payroll-model`, `admin-manager-payroll-data-access`, `admin-manager-payroll-feature`; the menu item in `navigation-config.unit.test.ts`.
