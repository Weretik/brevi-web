# Admin: Дзвінки Binotel

**Status:** implemented 2026-12-13. The requirements are in [specification 001](../../specs/admin/telephony/001-binotel-calls/README.md). The backend decisions are in the BreviERP specification TEL-001 (the Telephony module, Binotel webhook and background task). The consumed contract is the [OpenAPI snapshot](../../contracts/openapi/openapi.json) (`getCustomerCalls`, `getCallRecording`, `getTelephonyStatus`, `getInternalLines`, `getTelephonyStaff`, `createInternalLine`, `updateInternalLine`, `deleteInternalLine`).

Two pages of «Права доступу»: `calls` (the client card tab «Дзвінки» and «Слухати»; by default Admin and Manager) and `telephony-settings` (`/admin/telephony`, «Адміністрування → Телефонія Binotel»; view and «Прив'язувати внутрішні номери до менеджерів» for Admin). The Director always passes. Until the owner adds the Binotel secrets the tab says Binotel is not connected and the settings page shows what is missing.

- **Client card tab «Дзвінки»:** calls of the client's contact phones for all time, 20 per page, newest first; chips «Усі / Вхідні / Вихідні / Пропущені»; columns «Дата і час», «Тип», «Номер», «Менеджер», «Результат», «Запис» with «Слухати» (a fresh link each time, played in place). Polls every 20 seconds. The empty table says why it is empty.
- **«Телефонія Binotel»:** problems only (no key and secret, no webhook token, the task's last error) with what to do, the history progress while it loads, numbers without a manager with «Прив’язати», and the table of internal numbers; a row or «Додати номер» opens `ReferenceEditorDrawer` (number, manager, «Видалити»).

## Structure diagram

```mermaid
flowchart LR
  App[admin-react: menu, route in RequirePageAccess, card tab right] --> Feature[telephony feature: card tab, settings page, drawer]
  Clients[counterparties feature: client card tab «Дзвінки»] --> Feature
  Feature --> Model[telephony model: calls, settings, formats, problems]
  Feature --> DA[telephony data-access: RTK Query]
  DA --> Backend[BreviERP /api/telephony]
```

## Code structure

```text
libs/admin/telephony/
├── model/src/call.ts, telephony-settings.ts      # call, page, query; status, lines, staff, form
├── model/src/call-format.ts                       # Kyiv time, lengths, type and result labels
├── model/src/telephony-problems.ts                # problems of the connection, history line, empty-list reason
├── model/src/internal-line-form.ts                # 1–10 digits, manager chosen
├── data-access/src/telephony-api.ts               # calls, recording, status, lines, staff; Ukrainian errors
├── data-access/src/internal-lines-api.ts          # create, update, delete a line
├── data-access/src/telephony-response.ts          # contract → model
└── feature/src/
    ├── components/calls/                          # CustomerCalls tab, table, «Слухати»
    ├── components/settings/                       # status panel, lines table, unassigned numbers, drawer and its hook
    ├── pages/telephony-settings-page.tsx          # «Телефонія Binotel»
    └── telephony.routes.tsx                       # /admin/telephony
apps/admin-react/src/app/router/{navigation/legacy-menu-admin.ts,routes/admin-route-definitions.tsx}   # menu item, route
apps/admin-react/src/app/slots/counterparties/use-counterparty-card-access.ts                           # tab right `calls`
```

## Tests

`npx nx test admin-telephony-feature`, `admin-telephony-data-access`, `admin-telephony-model`:

- `feature/src/components/calls/customer-calls.component.test.tsx`: rows, filters, polling, «Слухати», empty reason.
- `feature/src/components/settings/telephony-settings.component.test.tsx`: problems only, unassigned number into the drawer, editing hidden without the right.
- `data-access/src/telephony-response.unit.test.ts`, `model/src/call-format.test.ts`, `model/src/telephony-problems.test.ts`.
- `libs/admin/counterparties/feature/src/pages/customers/customer-detail-page.component.test.tsx` and `apps/admin-react/src/app/router/navigation/navigation-config.unit.test.ts`: the tab and the menu item.
