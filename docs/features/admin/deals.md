# Admin: Угоди

**Status:** implemented 2026-12-09. The requirements are in [specification 001](../../specs/admin/deals/001-deals-page/README.md). The backend decisions are in the BreviERP specification DEAL-001 (the Deals module, import from KeepinCRM). The consumed contract is the [OpenAPI snapshot](../../contracts/openapi/openapi.json) (`getDeals`, `getDeal`, `importDealsFromKeepinCrm`).

`/crm/deals` («Менеджер сервісу → Угоди») is the page `deals` of «Права доступу». By default Admin has «Бачить» and «Оновлювати угоди з KeepinCRM», Manager has «Бачить», and the Director always has both. Deals come from KeepinCRM and are read only in Brevi.

- **Table:** «Угода» (title and KeepinCRM number), «Клієнт» (a link to the client card; KeepinCRM's name with «клієнта не знайдено в Brevi» when the client is not in Brevi), «Стадія» (with the result), «Сума» with the currency, «Відповідальний», «Створено». Newest first, 50 rows per page from the server.
- **Filters:** search by title or client (300 ms pause) and the chip «Стадія» with the stages seen in the list (there is no stages endpoint). Search, stage, page and the open deal live in the URL (`?q=&stage=&page=&deal=`). The filter row has no «Знайдено: N із M» (the server gives no unfiltered total); the pager shows the count.
- **Side panel:** a row opens the deal read only in the view-only `ReferenceEditorDrawer` (no form, only «Закрити»), split into blocks: a head with the sum large, the stage, funnel and result; «Клієнт і відповідальний»; «Дати» (створено, закрито, оновлено, № у KeepinCRM); «Товари (N)» with назва, артикул, кількість, ціна, сума and «Разом»; «Коментар».
- **«Оновити з KeepinCRM»:** only with «Редагувати»; locked while running; then the line «Отримано N: додано N, оновлено N, без змін N, клієнта не знайдено N.» (with «Пропущено N: » and the first three reasons, the rest as «і ще N», when deals were skipped) and the list refreshes. On 409 (another import runs) or 503 (KeepinCRM failed, nothing changed) the server's text is shown.
- **Empty:** before the first import the page says where deals come from and shows the import button to those who may press it.
- **Client card:** the tab «Угоди» (with «Бачить» on `deals`) lists the client's deals for all time, 20 per page; a row opens the deal on this page. See [clients](counterparties/clients.md).

## Structure diagram

```mermaid
flowchart LR
  App[admin-react: menu, route in RequirePageAccess] --> Feature[deals feature: page, side panel, import]
  Clients[counterparties feature: client card tab «Угоди»] --> Feature
  Feature --> Model[deals model: query, stages, formats]
  Feature --> DA[deals data-access: RTK Query]
  DA --> Backend[BreviERP /api/deals]
```

## Code structure

```text
libs/admin/deals/
├── model/src/deal.ts                         # deal, line, page, query, import result
├── model/src/deal-query.ts                   # URL ↔ query, 50 per page, stages seen so far
├── model/src/deal-format.ts                  # sums, quantities, Kyiv dates, the import result line
├── data-access/src/deals-api.ts              # GET list, GET card, POST import; Ukrainian errors
├── data-access/src/deals-response.ts         # contract → model
└── feature/src/
    ├── pages/deals-page.tsx, use-deals-page.ts            # the page and its controller (URL state, import)
    ├── components/list/                                     # table, client cell, stage chip, client card tab
    ├── components/card/                                     # side panel: head, blocks, lines
    ├── components/import/                                   # import hook (mutation and texts), the empty view
    └── deals.routes.tsx                                     # /crm/deals, dealPath()
libs/admin/shared/ui/src/keepin-crm/                     # shared «Оновити з KeepinCRM» button and import hook
apps/admin-react/src/app/router/{navigation/legacy-menu-work.ts,routes/admin-route-definitions.tsx}   # menu item, route
apps/admin-react/src/app/slots/counterparties/use-counterparty-card-access.ts                          # tab right
```

## Tests

`npx nx test admin-deals-feature`, `admin-deals-data-access`, `admin-deals-model`:

- `feature/src/pages/deals-page.component.test.tsx`: list, missing client note, empty view, import button by right, pending lock, result line, server error text, stage and search, side panel, load error.
- `feature/src/pages/use-deals-page.unit.test.tsx` (URL ↔ query, search pause) and `feature/src/components/import/use-deals-import.unit.test.ts` (one import at a time, result line, server text on 409/503).
- `feature/src/components/list/customer-deals.component.test.tsx`: the client card tab.
- `data-access/src/deals-response.unit.test.ts`, `model/src/deal-query.test.ts`, `model/src/deal-format.test.ts`.
- `libs/admin/counterparties/feature/src/pages/customers/customer-detail-page.component.test.tsx` and `apps/admin-react/src/app/router/navigation/navigation-config.unit.test.ts`: the tab and the menu item.
