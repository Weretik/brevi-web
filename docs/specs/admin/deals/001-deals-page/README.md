# Admin React: «Угоди»

**Status:** implemented 2026-12-09. **Backend:** BreviERP DEAL-001 (`docs/sdd/specs/deals/001-deals-from-keepincrm/README.md`, PR Weretik/BreviERP#241), endpoints `getDeals`, `getDeal` and `importDealsFromKeepinCrm`; the contract snapshot is synced from the branch `feat/keepincrm-tasks-deals-import` until it merges. **Owner decision (2026-12-09):** deals move from KeepinCRM into Brevi, read only in this stage.

## Goal and scope

Managers see the deals (KeepinCRM «угоди») of every client in Brevi: stage, sum, responsible and goods, before KeepinCRM is switched off. One read-only list with search and a stage filter, a side panel per deal, an import button, and a «Угоди» tab in the client card.

Actor: a role with the page `deals` on «Права доступу» (group «Менеджер сервісу»; by default Admin «Бачить» and «Оновлювати угоди з KeepinCRM», Manager «Бачить»; the Director always). Route `/crm/deals`, menu «Менеджер сервісу → Угоди».

Out of scope: creating, editing or deleting deals (creating and editing added by [002](../002-deal-create-edit/README.md)); a stages endpoint (the filter offers the stages seen in the list); the period filter of the client card (deals there are shown for all time).

## Rules

- **R-01** The table shows the newest opened deals first, 50 per page from the server. Columns: «Угода» (title and «№ <KeepinCRM id>», mono), «Клієнт», «Стадія» (with the result under it when KeepinCRM has one), «Сума» (Ukrainian format with the currency, mono, right-aligned), «Відповідальний», «Створено» (Kyiv date, mono).
- **R-02** «Клієнт» links to the client card when the deal has a client id. Without one it shows KeepinCRM's name and the problem note «клієнта не знайдено в Brevi»; nothing marks a deal whose client was found.
- **R-03** Search in its own row (title or client name, 300 ms pause) and the chip «Стадія» with the stages seen so far. Search, stage, page and the open deal live in the URL (`?q=&stage=&page=&deal=`); a filter change returns to page 1.
- **R-04** A row opens a read-only side panel (`ReferenceEditorDrawer`): client, responsible, funnel, stage, sum, result, created, closed, KeepinCRM number, last update in Brevi, the lines (назва, артикул, кількість, ціна, сума) and the comment.
- **R-05** «Оновити з KeepinCRM» shows only with «Редагувати» on `deals`. It is locked while the import runs (a second click does nothing). After success it shows «Отримано N: додано N, оновлено N, без змін N, клієнта не знайдено N.» (plus the skipped deals, when any) and the list refreshes. On 409 or 503 it shows the server's text. No `requestId`: the backend import is an upsert by the KeepinCRM id.
- **R-06** States: loading; nothing imported yet («Угод ще немає», where deals come from, and the import button for those who may press it); nothing found with filters; load error with «Повторити».
- **R-07** The client card has the tab «Угоди» when the user has «Бачить» on `deals`: this client's deals (`customerId`), 20 per page, without the client column; a row opens the deal on «Угоди».

## Scenarios

- **SC-01** The page asks for page 1 of 50 and lists the deals with the client link, the missing-client note, the sum and the date.
- **SC-02** With no deals and no filters, the page explains the import; the button is there only with «Редагувати».
- **SC-03** Without «Редагувати» the header has no import button.
- **SC-04** Two quick clicks send one import; while it runs the button reads «Оновлення…» and is disabled; the result line appears after success.
- **SC-05** On 409 or 503 the server's message is shown.
- **SC-06** The stage chip and the search change the request and return to page 1.
- **SC-07** A row opens the side panel with the lines and the comment, with no edit button.
- **SC-08** The menu shows «Угоди» to Manager and Admin and hides it from other roles by default; the client card shows the tab only with the right.

## Design

| Layer       | Path                                           | Responsibility                                                        |
| ----------- | ---------------------------------------------- | --------------------------------------------------------------------- |
| model       | `libs/admin/deals/model/src/`                  | deal types, URL ↔ query, known stages, money, dates, the result line  |
| data-access | `libs/admin/deals/data-access/src/`            | RTK Query endpoints on the typed client, mappers, Ukrainian errors    |
| feature     | `libs/admin/deals/feature/src/pages/`          | page and its URL state hook                                           |
| feature     | `libs/admin/deals/feature/src/components/`     | table, client cell, stage chip, side panel, import button, empty view |
| clients     | `libs/admin/clients/feature/src/`              | tab «Угоди» in the client card (`CustomerCardAccess.deals`)           |
| app         | `apps/admin-react/src/app/{router,slots,test}` | menu `access: 'deals'`, route in `RequirePageAccess`, `defaultAccess` |

## Tasks and evidence

- **TS-01** model: `deal-query.test.ts`, `deal-format.test.ts` (R-01, R-03, R-05).
- **TS-02** data-access: `deals-response.unit.test.ts` (mappers, 404, 409 and 503 texts).
- **TS-03** feature: `deals-page.component.test.tsx` (SC-01 to SC-07), `customer-deals.component.test.tsx` (R-07).
- **TS-04** app and client card: menu, route, `defaultAccess`, client card tab (SC-08).
- **TS-05** contract sync, feature card, catalog row, spec index.

**Evidence (2026-12-09):** `npx nx test` passes for `admin-deals-model` (9), `admin-deals-data-access` (6), `admin-deals-feature` (10), `admin-clients-feature` (client card tests) and `admin-react` (router tests). lint, typecheck and typecheck-tests pass for the five projects; `architecture:structure` and `docs:check` pass. `contracts:drift` fails until BreviERP#241 merges into `master`; then sync again from `master`.
