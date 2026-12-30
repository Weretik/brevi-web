# Admin: Угоди

**Status:** implemented 2026-12-09, create and edit 2026-12-13, retro bonus, stage list, responsible employee and delete 2026-12-14, prepayment date 2026-12-30. The requirements are in specifications [001](../../specs/admin/deals/001-deals-page/README.md) (list, card, import), [002](../../specs/admin/deals/002-deal-create-edit/README.md) (create, edit) and [003](../../specs/admin/deals/003-deal-retro-bonus-stages-staff-delete/README.md) (retro bonus, «Етапи угод», employee, delete) and [004](../../specs/admin/deals/004-deal-prepayment-month-sales/README.md) (prepayment date, «Продажі за місяць»). The backend decisions are in the BreviERP specifications DEAL-001–DEAL-004. The consumed contract is the [OpenAPI snapshot](../../contracts/openapi/openapi.json) (`getDeals`, `getDeal`, `getDealOptions`, `createDeal`, `editDeal`, `deleteDeal`, `getDealLinks`, `saveDealStages`, `importDealsFromKeepinCrm`, `getMonthSales` for the [desk block](dashboard.md)).

`/crm/deals` («Менеджер сервісу → Угоди») is the page `deals` of «Права доступу»: «Бачить», «Створювати угоди», «Змінювати угоди, етапи угод і оновлювати угоди з KeepinCRM», «Видаляти угоди». By default Admin has all four, Manager the first three, and the Director always. A deal is made in Brevi (here or on the client card) or imported from KeepinCRM; every deal is edited and can be deleted in Brevi, and an edited or deleted imported deal is not overwritten or brought back by the import.

- **Table:** «Угода» (title and KeepinCRM number), «Клієнт» (a link to the client card; KeepinCRM's name with «клієнта не знайдено в Brevi» when the client is not in Brevi), «Стадія» (with the result), «Сума» with the currency, «Відповідальний», «Створено»; the client's legal entity stands under the client. Newest first, 50 rows per page from the server.
- **Filters:** search by title or client (300 ms pause), the chip «Стадія» with the stages in use (`getDealOptions`) and those seen in the list, the chip «Відповідальний» with the employees of `getDealOptions`, and two dates «Відкрито від» / «Відкрито до» (Kyiv days, both included; right «Бачить», no new right). All combine, change the page to 1 and live in the URL with the page and the open deal (`?q=&stage=&resp=&from=&to=&page=&deal=`). The filter row has no «Знайдено: N із M» (the server gives no unfiltered total); the pager shows the count.
- **Side panel:** a row opens the deal in `ReferenceEditorDrawer` (`DealDrawer`), split into blocks: a head with the sum large, the stage, funnel and result; «Клієнт і відповідальний»; «Дати» (створено, передоплата, закрито, оновлено, № у KeepinCRM); «Товари (N)» with назва, артикул, кількість, ціна, сума and «Разом»; «Коментар». With a retro bonus the head also shows «Ретробонус … · для зарплати …». The description says whether the deal was made in Brevi, came from KeepinCRM or was changed in Brevi. «Редагувати» (right «Редагувати») turns it into the form; «Видалити» (right «Видаляти») asks for a confirmation that warns about records other modules link to the deal (`getDealLinks`), then sends the version.
- **«Нова угода» and the form:** «Нова угода» (right «Створювати», `?deal=new`) and «Редагувати» use one form: назва, клієнт (active client of «Контрагенти», required; an imported deal without a found client keeps KeepinCRM's name), юрособа (the client's legal entity, [CP-004](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/counterparties/004-customer-legal-entities/README.md): the only one is chosen by itself, among several the person chooses, hidden for a client without entities, cleared when the client changes), відповідальний (an active manager or admin of Brevi; the form opens with the saved employee, and an imported KeepinCRM name opens with the only employee of the same words, so changing only the comment, goods or price keeps it; an unmatched name stays until one is chosen), воронка (names in use as suggestions), етап (only from «Етапи угод»; an imported deal may keep its own), результат, dates, товари (правка 24: «Додати з каталогу» searches sewing models or PPE of the catalogue, «Додати з КП» offers the saved КП «під запит» of the chosen client and takes only the ticked products, «Додати разовий товар» is a name typed by hand; a catalogue or КП product keeps its name and code, its quantity and price always start empty and must be typed, the КП is not changed), сума (Σ к-сть × ціна of the goods, typed only without goods), валюта, ретробонус (not above the sum) and the read-only «Сума для зарплати», коментар. A new deal keeps one `requestId` per attempt; an edit sends the card's `version` and shows the server's 409 text.
- **«Дата передоплати»:** makes the deal a sale of «Продажі за місяць» and of [«Зарплата менеджерів»](manager-payroll.md), counted in the month of «Відкрита». The first date typed moves «Відкрита» to the same day; «Відкрита» can then be changed by hand, and the field names the month when the two differ. Not in the future.
- **«Етапи угод»:** a button on the page (right «Редагувати») opens the list in a side panel: rename, up, down, remove, «Додати етап»; a name twice is refused; «Зберегти» sends the whole list. Deals keep their stage when it is removed.
- **«Оновити з KeepinCRM»:** only with «Редагувати»; locked while running; then the line «Отримано N: додано N, оновлено N, без змін N, клієнта не знайдено N.» (with «Пропущено N: » and the first three reasons, the rest as «і ще N», when deals were skipped) and the list refreshes. On 409 (another import runs) or 503 (KeepinCRM failed, nothing changed) the server's text is shown.
- **Empty:** with no deal yet the page says how to make one or bring them from KeepinCRM and shows the import button to those who may press it.
- **Client card:** the tab «Угоди» (with «Бачить» on `deals`) lists the client's deals of every legal entity for all time, 20 per page, with the column «Юрособа» instead of «Клієнт»; a row opens the deal on this page; «Нова угода» (right «Створювати» on `deals`) opens the same form with this client. See [clients](counterparties/clients.md).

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
├── model/src/entities/deal.ts                # deal, line, page, query, import result, options, input
├── model/src/entities/deal-result.ts         # results in Ukrainian
├── model/src/entities/deal-query.ts          # URL ↔ query (search, stage, employee, period), 50 per page, stages seen so far
├── model/src/entities/month-sales.ts         # «Продажі за місяць»: month, managers, months of the year, sales
├── model/src/entities/deal-format.ts         # sums, quantities, Kyiv dates, the import result line
├── model/src/forms/deal-form.ts              # form values, checks (retro bonus), form → input
├── model/src/forms/deal-lines.ts             # catalogue/КП product and one-off lines, saved lines
├── model/src/forms/deal-prepayment.ts        # «Дата передоплати»: moves the opening date, names the month
├── model/src/forms/deal-responsible.ts       # an imported responsible name → the only employee with it
├── model/src/forms/deal-sums.ts              # line and deal sums (к-сть × ціна), retro bonus, salary sum
├── data-access/src/deals-api.ts              # list, card, options, create (requestId), edit and delete (version), links, stages, import
├── data-access/src/deals-response.ts         # contract → model
├── data-access/src/month-sales-response.ts   # month sales → model
└── feature/src/
    ├── pages/deals-page.tsx, use-deals-page.ts            # the page and its controller (URL state, import)
    ├── components/list/                                     # table, client cell, client card tab with «Нова угода»
    ├── components/filters/                                  # stage chip, employee chip, period dates
    ├── components/card/                                     # card blocks: head, facts, lines
    ├── components/editor/                                   # DealDrawer, use-deal-editor (view/edit/new, requestId), client search
    ├── components/form/                                     # form fields, stage block (stage select), client, responsible and funnel fields
    ├── components/lines/                                    # lines editor and one line row (catalogue/КП or one-off)
    ├── components/pickers/                                  # «Додати з каталогу» and «Додати з КП» dialogs and their hooks (quotes data-access)
    ├── components/delete/                                   # «Видалити»: hook (links, version) and the confirmation
    ├── components/stages/                                   # «Етапи угод»: hook (rows, duplicate check, save) and the side panel
    ├── components/import/                                   # import hook (mutation and texts), the empty view
    └── deals.routes.tsx                                     # /crm/deals, dealPath()
libs/admin/shared/ui/src/keepin-crm/                     # shared «Оновити з KeepinCRM» button and import hook
apps/admin-react/src/app/router/{navigation/legacy-menu-work.ts,routes/admin-route-definitions.tsx}   # menu item, route
apps/admin-react/src/app/slots/counterparties/use-counterparty-card-access.ts                          # tab right
```

## Tests

`npx nx test admin-deals-feature`, `admin-deals-data-access`, `admin-deals-model`:

- `feature/src/pages/deals-page.component.test.tsx`: list, missing client note, empty view, import button by right, pending lock, result line, server error text, stage and search, side panel, load error, «Нова угода» with a one-off product and `requestId`, products from the catalogue and the client's КП with empty quantity and price, the responsible kept when only the comment changes, the client's only legal entity taken and a choice asked among two, the button by right, edit with the version, stage and employee selects and retro bonus, delete with the links warning, «Етапи угод», buttons by right.
- `feature/src/pages/use-deals-page.unit.test.tsx` (URL ↔ query incl. employee and period, search pause) and `feature/src/components/import/use-deals-import.unit.test.ts` (one import at a time, result line, server text on 409/503).
- `feature/src/components/list/customer-deals.component.test.tsx`: the client card tab, «Нова угода» with the client chosen, the button by right on `deals`.
- `data-access/src/deals-response.unit.test.ts`, `month-sales-response.unit.test.ts`, `model/src/forms/deal-prepayment.test.ts`, `model/src/deal-query.test.ts`, `model/src/deal-format.test.ts`, `model/src/deal-form.test.ts`, `model/src/deal-sums.test.ts`, `model/src/deal-result.test.ts`.
- `libs/admin/counterparties/feature/src/pages/customers/customer-detail-page.component.test.tsx` and `apps/admin-react/src/app/router/navigation/navigation-config.unit.test.ts`: the tab and the menu item.
