# Admin: Угоди

**Status:** implemented 2026-12-09, create and edit 2026-12-13. The requirements are in specifications [001](../../specs/admin/deals/001-deals-page/README.md) (list, card, import) and [002](../../specs/admin/deals/002-deal-create-edit/README.md) (create, edit). The backend decisions are in the BreviERP specifications DEAL-001 and DEAL-002. The consumed contract is the [OpenAPI snapshot](../../contracts/openapi/openapi.json) (`getDeals`, `getDeal`, `getDealOptions`, `createDeal`, `editDeal`, `importDealsFromKeepinCrm`).

`/crm/deals` («Менеджер сервісу → Угоди») is the page `deals` of «Права доступу»: «Бачить», «Створювати угоди», «Змінювати угоди і оновлювати їх з KeepinCRM». By default Admin and Manager have all three, and the Director always. A deal is made in Brevi (here or on the client card) or imported from KeepinCRM; every deal is edited in Brevi, and an edited imported deal is not overwritten by the import.

- **Table:** «Угода» (title and KeepinCRM number), «Клієнт» (a link to the client card; KeepinCRM's name with «клієнта не знайдено в Brevi» when the client is not in Brevi), «Стадія» (with the result), «Сума» with the currency, «Відповідальний», «Створено». Newest first, 50 rows per page from the server.
- **Filters:** search by title or client (300 ms pause) and the chip «Стадія» with the stages in use (`getDealOptions`) and those seen in the list. Search, stage, page and the open deal live in the URL (`?q=&stage=&page=&deal=`). The filter row has no «Знайдено: N із M» (the server gives no unfiltered total); the pager shows the count.
- **Side panel:** a row opens the deal in `ReferenceEditorDrawer` (`DealDrawer`), split into blocks: a head with the sum large, the stage, funnel and result; «Клієнт і відповідальний»; «Дати» (створено, закрито, оновлено, № у KeepinCRM); «Товари (N)» with назва, артикул, кількість, ціна, сума and «Разом»; «Коментар». The description says whether the deal was made in Brevi, came from KeepinCRM or was changed in Brevi. «Редагувати» (right «Редагувати») turns it into the form.
- **«Нова угода» and the form:** «Нова угода» (right «Створювати», `?deal=new`) and «Редагувати» use one form: назва, клієнт (active client of «Контрагенти», required; an imported deal without a found client keeps KeepinCRM's name), відповідальний, воронка, етап (names in use as suggestions, new ones allowed), результат, dates, товари (к-сть × ціна), сума (of the goods, typed only without goods), валюта, коментар. A new deal keeps one `requestId` per attempt; an edit sends the card's `version` and shows the server's 409 text.
- **«Оновити з KeepinCRM»:** only with «Редагувати»; locked while running; then the line «Отримано N: додано N, оновлено N, без змін N, клієнта не знайдено N.» (with «Пропущено N: » and the first three reasons, the rest as «і ще N», when deals were skipped) and the list refreshes. On 409 (another import runs) or 503 (KeepinCRM failed, nothing changed) the server's text is shown.
- **Empty:** with no deal yet the page says how to make one or bring them from KeepinCRM and shows the import button to those who may press it.
- **Client card:** the tab «Угоди» (with «Бачить» on `deals`) lists the client's deals for all time, 20 per page; a row opens the deal on this page; «Нова угода» (right «Створювати» on `deals`) opens the same form with this client. See [clients](counterparties/clients.md).

## Structure diagram

```mermaid
flowchart LR
  App[admin-react: menu, route in RequirePageAccess] --> Feature[deals feature: page, side panel, import]
  Clients[counterparties feature: client card tab «Угоди»] --> Feature
  Feature --> Model[deals model: query, stages, formats, form]
  Feature --> DA[deals data-access: RTK Query]
  DA --> Backend[BreviERP /api/deals]
```

## Code structure

```text
libs/admin/deals/
├── model/src/deal.ts                         # deal, line, page, query, import result, options, input
├── model/src/deal-form.ts                    # form values, sums (к-сть × ціна), checks, form → input
├── model/src/deal-result.ts                  # results in Ukrainian
├── model/src/deal-query.ts                   # URL ↔ query, 50 per page, stages seen so far
├── model/src/deal-format.ts                  # sums, quantities, Kyiv dates, the import result line
├── data-access/src/deals-api.ts              # list, card, options, create (requestId), edit (version), import; Ukrainian errors
├── data-access/src/deals-response.ts         # contract → model
└── feature/src/
    ├── pages/deals-page.tsx, use-deals-page.ts            # the page and its controller (URL state, import)
    ├── components/list/                                     # table, client cell, stage chip, client card tab with «Нова угода»
    ├── components/card/                                     # card blocks: head, facts, lines
    ├── components/editor/                                   # DealDrawer, use-deal-editor (view/edit/new, requestId), client search
    ├── components/form/                                     # form fields, stage block, lines editor, client and name fields
    ├── components/import/                                   # import hook (mutation and texts), the empty view
    └── deals.routes.tsx                                     # /crm/deals, dealPath()
libs/admin/shared/ui/src/keepin-crm/                     # shared «Оновити з KeepinCRM» button and import hook
apps/admin-react/src/app/router/{navigation/legacy-menu-work.ts,routes/admin-route-definitions.tsx}   # menu item, route
apps/admin-react/src/app/slots/counterparties/use-counterparty-card-access.ts                          # tab right
```

## Tests

`npx nx test admin-deals-feature`, `admin-deals-data-access`, `admin-deals-model`:

- `feature/src/pages/deals-page.component.test.tsx`: list, missing client note, empty view, import button by right, pending lock, result line, server error text, stage and search, side panel, load error, «Нова угода» with goods and `requestId`, the button by right, edit with the version.
- `feature/src/pages/use-deals-page.unit.test.tsx` (URL ↔ query, search pause) and `feature/src/components/import/use-deals-import.unit.test.ts` (one import at a time, result line, server text on 409/503).
- `feature/src/components/list/customer-deals.component.test.tsx`: the client card tab, «Нова угода» with the client chosen, the button by right on `deals`.
- `data-access/src/deals-response.unit.test.ts`, `model/src/deal-query.test.ts`, `model/src/deal-format.test.ts`, `model/src/deal-form.test.ts`, `model/src/deal-result.test.ts`.
- `libs/admin/counterparties/feature/src/pages/customers/customer-detail-page.component.test.tsx` and `apps/admin-react/src/app/router/navigation/navigation-config.unit.test.ts`: the tab and the menu item.
