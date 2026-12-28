# Admin: «Склад тканин»

**Status:** implementation exists, checked 2026-11-12 (menu of four items, UX stage 1; «Рух тканини» journal, UX stage 2; «Залишки» with booking, UX stage 3; «Що замовити», UX stage 4; «Звіти», UX stage 5). SDD: [UX stage 2, movement journal](../../specs/admin/warehouse/005-movement-journal/README.md), [UX stage 3, stock with booking](../../specs/admin/warehouse/006-stock-booking/README.md), [UX stage 4, what to order](../../specs/admin/warehouse/007-to-order/README.md), [UX stage 5, reports](../../specs/admin/warehouse/008-reports/README.md), [warehouse stage 2, ledger rules and three pages](../../specs/admin/warehouse/001-ledger-pages/README.md), [stage 3, edit, void and restore](../../specs/admin/warehouse/002-movement-revisions/README.md), [stage 4, issue by actual cutting](../../specs/admin/warehouse/003-issue-by-cutting/README.md), [stage 5, the four reports](../../specs/admin/warehouse/004-reports/README.md), [«Фактична витрата» of a task item](../../specs/admin/warehouse/009-actual-usage/README.md); backend [WH-001](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/001-warehouse-module) [WH-002](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/002-ledger-rules) [WH-003](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/003-movement-revisions) [WH-004](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/004-issue-by-cutting) [WH-005](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/005-reports) and [WH-006, transfer from v133](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/006-v133-transfer) and [WH-007, movement journal](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/007-movement-journal) and [WH-008, stock booking columns](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/008-stock-booking-columns) and [WH-009, to-order dates](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/009-to-order-dates) and [WH-010, report periods](https://github.com/Weretik/BreviERP/tree/main/docs/sdd/specs/warehouse/010-report-periods) and [WH-011, actual usage](https://github.com/Weretik/BreviERP/tree/master/docs/sdd/specs/warehouse/011-actual-usage).

«Склад тканин» is its own sidebar block right under «Швейний цех» (backend module Warehouse, `api/warehouse/...`, «Права доступу» page `fabric-stock`). Since 2026-11-12 it has four items: «Залишки», «Рух тканини», «Що замовити» (tabs «Тканина» and «Фурнітура», `?tab=fabric|hardware`) and «Звіти» (tabs «План і факт», «Витрата за період», «Вартість», `?tab=plan-fact|consumption|valuation`). A tab shows only when its own «Права доступу» page is open (`useAccess` from the app, `use-warehouse-access.ts`); the menu item shows when any of its tabs is open. The old addresses `/warehouse/opening`, `/booking`, `/hardware`, `/plan-fact` and `/valuation` redirect to the right item and tab. The four reports are their own «Права доступу» pages: `fabric-plan-fact`, `fabric-booking`, `fabric-valuation` (Admin by default) and `hardware-order` (Admin and WorkshopChief by default). Recording movements is for the head of the workshop and Admin; the server decides it and hides prices from everybody else.

- **«Рух тканини»** (`/warehouse/movements`). A compact journal: every movement, newest operation date first, 50 per page with «1–50 із N», «Назад» and «Далі». Columns: date, «Операція» (only «Прихід» or «Розхід»: every issue is «Розхід», an opening is «Прихід», an adjustment or storno goes by the sign; the task and model stay in «Звідки / куди»), fabric · colour (offer code, «→ FAB-023» when it is on the shelf as another code), «Звідки / куди» (`Ц-12 · модель`, supplier · document, «Куди використано» or the reason of an adjustment; «На 1 виріб» under an issue by cutting), the signed quantity (a receipt in green) and «Залишок пари» after the movement (every code of the fabric in this colour; red below zero). Only problems are marked: a cancelled row is greyed with «Прибрано з обліку» or «Скасовано». Filters: one search over every text (fabric, code, colour, supplier, document, task `Ц-12`, model, destination, note; every word must match), the kind chips with counts («Усі», «Прихід», «На завдання», «Разова витрата», «Уточнення», «Початкові», «Відмінені»; `?kind=Opening` opens on «Початкові») and the period chip («Сьогодні», «Цей тиждень», «Цей місяць», «Минулий місяць», «Свій період» with two dates). A row opens its side panel: the operation, the fabric, where from or to, who recorded it and when, with «Історія правок» once changed, «Відмінити операцію…» and «Редагувати» («Правка руху» with the fields of its kind and the effect on the balance; a receipt may move to another offer or colour, an issue to another pair). «Відмінити операцію…» is one dialog with a reason (3–500 characters) and a choice: «Прибрати з обліку» (default; the row stays with no effect and can be taken back in «Історія правок») or «Записати зворотну операцію» where the server allows it (an opening, a receipt, an adjustment or a one-off issue; an order issue is reversed as a whole package on its card). «Історія правок» shows values before and after each change and «Скасувати останню правку» while nobody changed it since. «Новий прихід» (the one orange action) and «Видача на завдання» are in the header; «Разова витрата», «Внести початковий залишок» and «Вивантажити рух в Excel» are in «Ще». «Новий прихід» records a receipt of the exact offer picked (supplier is a free name with suggestions); after a save the panel stays open for the next roll with metres and document cleared. «Разова витрата» takes a pair the stock holds, shows the balance after it (a shortage becomes a visible minus) and «Куди використано / контрагент». «Видача на завдання» finds an open item (number, client, model or fabric) and shows its fabric card with «Фактична витрата»: rows of any pair of «Залишки» (for a planned part, as «заміна» of it, or «Поза планом» with a role), metres and «Дата витрати» each, then «Списати» at once, with no cut count; the plan does not change. The metres of one pair may not exceed its stock: a red «Не вистачає X м, на складі Y м. Списати неможливо.» stands under the row and «Списати» is off (the server refuses the same with the same words). The card lists every movement of the item («Дата», «Тканина», «Колір», «Метри», «Що», «Хто») with «Виправити» (the movement edit) and «Скасувати» (the cancel dialog), so a correction changes the same movement and spends nothing twice. «Вивантажити рух в Excel» reads every page of the current filter into an `.xlsx` (frozen header, filter, text never turns into a formula).
- **«Залишки»** (`/warehouse/stock`, the old `/production/fabric-stock` redirects). One row per fabric and colour (pair) under a fabric row with its codes, composition, density and totals; a fabric row folds (folded by default, opened while a search or a filter is on). Columns that sort: «Залишок, м», «У броні» (what open production plans still need of the pair, from the booking of «Що замовити»), «Вільно» (metres − booked, red below zero) and «Остання операція» (`Ц-14 · 11.11`, `прихід ВН-3201 · 03.11`). Only problems are marked: «Відʼємний» and «Замовити N». Filters: the local search over codes, names and colours, problem chips with counts («Усі», «Відʼємні», «Не вистачає під завдання», «Мало (менше 5 м)»; a chip with 0 hides) and «Постачальник» of the fabric; «Знайдено: N із M». A pair opens its side panel: «Залишок», «У броні», «Вільно», what to order, the lines by code of an alias group, «Під які завдання заброньовано» (task, client, model, metres, what is missing), the last five movements and «Уся історія в «Рух тканини» →» (opens the journal with `?search=` of the pair). For people who may move stock the panel has «Уточнити залишок» (the counted total with a reason; it may not create or deepen a shortage) and «Прихід». The header has «Видача на завдання» and «Прихід»; «Ще» holds «Разова витрата», «Внести початковий залишок», Excel and «Перенесення з v133». «Ще › Завантажити залишки в Excel» exports the whole merged stock whatever the search shows: code, name, composition, density, colour, metres, booked and free, with the Kyiv export time, the count and the total. «Ще › Перенесення з v133» (Admin, `permissions.canTransfer`) opens a side panel: the person picks every `.jsonl` file of the `d1` folder of the old «Цех» export (only the columns the transfer reads are sent, rows keep their file order) and an optional export name for the journal. The server checks it at once without saving: old «Цех», what Brevi gets and what it holds now, errors (block the transfer), notes, and a warning when records entered in Brevi would be removed. «Перенести» replaces the whole stock; with such records only after the confirmation is ticked. The same export again changes nothing.
- **«Внести початковий залишок»** (side panel from «Рух тканини › Ще»; was the page «Початкові залишки»): fabric offer, colour of «Кольори», metres from 0, date; the panel stays open for the next pair. Once per fabric and colour; the server refuses a second one. Openings are the «Початкові» filter of «Рух тканини», with «Відмінити операцію».

- **«Звіти › План і факт»** (`/warehouse/reports?tab=plan-fact`). Main fabric by model for items issued for all their products. Figures: tasks and products, plan / fact per product, overspending (red above 5%) with the per cent, «Не порівняти» when there is any. Search (model, client, fabric, `Ц-12`), chips «Усі», «Перевитрата понад 5%», «Не порівняти» (empty ones hide) and a period chip («Усі дати», «Цей місяць», «Минулий місяць», «Цей квартал», «Свій період»; by the day of the last issue, server-side). One row per model sorted by deviation: tasks, plan and fact per product, «Відхилення» (red mark above 5%, «Немає норми» / «Не порівняти» marks, otherwise the number), difference in metres. A model opens its tasks with every material by role in a side panel. One item that cannot be compared makes the difference unknown and is counted.
- **«Звіти › Витрата за період»** (`/warehouse/reports?tab=consumption`, page `fabric-stock`; was the «Зведення витрати» panel of «Рух тканини»). Period chip («Цей тиждень», «Цей місяць» by default, «Минулий місяць», «Цей квартал», «Свій період»); figures «Прийшло», «Видано на завдання», «Разова витрата», «Уточнення»; search; one row per pair with sortable «Прийшло», «На завдання», «Разова», «Уточнення» (and «Видано, грн» for people who see prices).
- **«Що замовити › Тканина»** (`/warehouse/to-order?tab=fabric`, page `fabric-booking`). Figures «Замовити X м» (pairs, suppliers), «У броні», «Вільно на складі», «Без плану» when there is any. Search (fabric, colour, supplier, client, `Ц-12`), chips «Замовити» (default), «Усі», «Без плану» with counts, supplier chip. One row per pair: «Постачальник», «Потрібно до» (nearest date of a task still short, red within three days), «Покриття» bar «є X з Y», «Замовити, м»; sorted by the date, then metres. A row opens the queue of tasks in a side panel. «+ Прихід» on a row and in the panel (server `canReceive` and the page «Залишки») opens the receipt with the offer, colour and supplier filled in. «Без плану» lists items with an unknown need and links to «Норми витрати тканини». Reads only.
- **«Звіти › Вартість»** (`/warehouse/reports?tab=valuation`, page `fabric-valuation`). Positive stock at the lowest price of the fabric group in «Тканини». Figures: value (partial when some pairs have no price), metres, «Без ціни», «Дефіцит». Chips «Усі», «Без ціни», «Дефіцит» (the shortage table). One row per fabric, the most valuable first, with metres, price, value and a share bar; a fabric without a price is marked with «До «Тканини»»; a row opens its colours. Time of calculation and price source in the subtitle.
- **«Що замовити › Фурнітура»** (`/warehouse/to-order?tab=hardware`, page `hardware-order`). Full accessory need of open orders by model composition, the nearest due date first. Search (code, name, note, client, task), chips «Усі», «Неповна потреба», «Назву не знайдено» (empty ones hide); columns «Найближчий термін», «Завдань» and «Потреба» with its unit; a missing reference name is marked on the row. A row opens norm × products by task in a side panel. Excel with «Зведена потреба» and «За замовленнями».

Every form makes a new operation id and keeps it across failed tries, so a lost answer is replayed by the server instead of moving the stock twice; the default operation date is today in Kyiv. The «Тканина» section of an order item in «Швейний цех» ([production](production.md)) is `ItemFabricSection` of this library: the same card and «Фактична витрата» form, read through the orders endpoint. The card is two equal blocks, each with its total and a one-line hint. «План: запланована тканина» shows per material, colour and layer (main fabric, lining, insulation apart) За планом, Заброньовано («бронь знято» of every part once any actual usage of the item is recorded, even with fewer metres or another fabric; an item at «Завершено» holds nothing), На складі and Вільно після броні. «Факт: списана тканина» compares each planned part with what was written off of that very fabric and colour («Менше плану на…», «Точно за планом», «Понад план на…» above the whole plan of the item) and gives every other fabric a row of its own with its returns: «Заміна» (with the fabric it replaced, when known; counted in the total) or «Немає в плані» for a layer the plan does not have, outside the total; then come the write-off rows. The form asks one number for the whole record, «Кількість виробів цього списання» (1 to the quantity of the item), and before «Списати» shows each planned colour with «План на це списання», «Фактичні метри» and «Різниця з планом»; the saved records show the same under «План і факт кожного списання», records without the number are left out (WH-D78). A usage row asks only the fabric, colour, metres, day and «Шар виробу» (Верх by default), never what it replaced: the server finds the planned part of the same layer (WH-D71) and knows lining and insulation by their name even when «Верх» was left (WH-D76). «Перенести план у витрату» opens the same form filled with the metres of the plan not written off yet, a row per fabric and colour, and stays offered while any are left (WH-D77); the metres are checked and corrected before «Списати», a shortage names the fabric, the colour and the metres and blocks it, and a part written off whole is not offered again; «Повернути на склад» (`returnItemFabric`, `canReturn`) asks how much of a written-off pair was really used (all of it by default) and sends only the rest back to the stock, with the real date and its own operation id, shown in «Рух тканини» as «Повернення на склад» ([SDD 012](../../specs/admin/production/012-task-fabric-work-print/README.md)). An order-issue edit hides «Куди використано».

## Code structure

```text
libs/admin/warehouse/model/src/
  entities/stock/                         # pairs, fabrics, list, form choices
  entities/movements/fabric-movement.ts   # movement row and page, kinds, filters
  entities/operations/stock-operation.ts  # opening, receipt, issue, adjustment, edit, void, restore bodies, limits
  entities/consumption/                   # «Зведення витрати»
  entities/issues/item-fabric.ts          # item fabric card, availability pair, plan parts with layers
  entities/issues/fabric-issue.ts         # issues, lines and their movements (rows of «Фактична витрата»)
  forms/item-issue/                       # «Фактична витрата»: rows with days, purposes, body, shortage, transfer of the plan, returns
  forms/stock-operations/                 # form values, defaults, bodies, balance after an issue, adjustment change
  forms/movement-edit/                    # edit of one movement: signs by kind, validation, effect, body
  validators/stock-operations/            # metres, dates, texts, reason, adjustment target
  queries/stock/fabric-stock-search.ts    # colour key, local search, pair lookup
  queries/stock/stock-problems.ts         # problem chips, counts, supplier filter, column sort
  queries/movements/                      # movement page query, filter change, period presets
  mappers/format/                         # metres, money, Kyiv day and time
  mappers/stock/                          # «Остання операція» label
  mappers/movements/                      # «Операція», «Звідки / куди» and cancel marks of a journal row; rows of «Фактична витрата» as journal rows; plan against fact in words
  mappers/exports/                        # .xlsx writer (stored zip), stock, movement and accessory workbooks
  entities/reports/stock-reports.ts       # the four reports, result labels, units
  queries/reports/booking-filters.ts      # «Що замовити › Тканина»: search, chips, supplier, sort, coverage
  queries/reports/hardware-filters.ts     # «Що замовити › Фурнітура»: search, chips, sort
  queries/reports/plan-fact-filters.ts    # «План і факт»: deviation %, 5% threshold, chips, search, sort
  queries/reports/consumption-filters.ts, valuation-filters.ts # «Витрата за період» sort and search; «Вартість» chips, sort, share
  entities/transfer/, mappers/transfer/v133-export.ts # «Перенесення з v133»: result, JSONL files → transfer body
libs/admin/warehouse/data-access/src/
  api/warehouse-base-api.ts, api/fabric-stock.api.ts # endpoints and hooks on adminApi
  api/item-fabric.api.ts                  # issue-items search, «Нове завдання» availability of the asked fabric and colour pairs (`getFabricAvailability`), item card (orders or stock), issue, «Оновити план»
  api/stock-reports.api.ts, mappers/stock-reports.mapper.ts # the four reports
  mappers/stock/*, mappers/item/* # runtime-checked responses
  api/stock-transfer.api.ts, mappers/stock-transfer.mapper.ts # «Перенесення з v133» check and transfer
  validators/warehouse-response.ts, errors/warehouse-api-error.ts # the server's Ukrainian reason
libs/admin/warehouse/ui/src/
  tables/stock|movements|consumption/     # «Залишки», «Рух тканини», «Зведення витрати»
  forms/stock-operations/                 # receipt, opening, one-off issue, «Уточнити», offer and colour fields
  forms/movement-edit/                    # «Правка руху» fields
  tables/movements/fabric-movement-history-table.tsx # «Історія правок»
  components/movements/                   # search, kind chips with counts, period chip, «1–50 із N» pager
  panels/movements/                       # details of one movement for its side panel
  components/stock/, panels/stock/        # «Залишки» search, problem and supplier chips; pair details
  dialogs/stock-reason-dialog.tsx         # reason of a stock change
  dialogs/movement-cancel-dialog.tsx      # «Відмінити операцію…»: «Прибрати з обліку» or storno, with a reason
  panels/item-fabric/item-fabric-card.tsx # item fabric card: «План» and «Факт» as two equal blocks (item-fabric-block.tsx, item-fabric-fact.tsx)
  panels/item-fabric/item-fabric-plan-table.tsx, item-fabric-comparison-table.tsx # plan with its booking; fact against plan
  panels/item-fabric/item-fabric-usage-table.tsx # «Фактична витрата» rows with «Виправити» and «Скасувати»
  forms/item-issue/                       # «Фактична витрата» rows (pair, plan part, metres, day) and returns
  components/issue-items/                 # items found for «Видача на завдання»
  tables/reports/, components/reports/    # report tables, expandable row, order link, summary figures, filter bar
  panels/reports/                         # «Що замовити» pair: figures and queue of tasks
  panels/stock-transfer/                  # «Перенесення з v133» comparison, errors and notes
  components/menus/warehouse-more-menu.tsx # «Ще» menu of the rare page actions
libs/admin/warehouse/feature/src/
  warehouse.routes.tsx                    # createWarehouseRoutes({ useAccess }): stock, movements, to-order, reports, old-address redirects
  pages/movements|stock|reports/
  pages/to-order/, pages/reports/warehouse-reports-page.tsx # «Що замовити» and «Звіти» tab pages
  pages/tabs/                             # WarehouseTabsPage: tabs by rights in ?tab=, WarehouseTabProps
  components/operations/                  # receipt, opening, issue and adjustment side panels
  components/movements/                   # movement, «Правка руху» and «Історія правок» side panels
  components/stock/                       # «Залишок пари» side panel with its latest movements
  components/reports/                     # «Що замовити» pair and accessory, «План і факт» model side panels
  components/item-issue/                  # ItemFabricSection (exported to production), issue drawer, «Видача на завдання»
  hooks/item-issue/                       # «Фактична витрата» save with shortage lock, returns
  hooks/operations/use-stock-operation.ts # form state, operation id, save
  hooks/movements/                        # «Відмінити операцію…» (void or storno), export of every page
  hooks/debounce/                         # search delay
  hooks/files/download-file.ts
  components/transfer/, hooks/transfer/   # «Перенесення з v133» side panel: files, check, confirmation, transfer
apps/admin-react/src/app/router/
  legacy-menu.ts                          # «Склад тканин» block (four items, tab items accept several access pages)
  use-warehouse-access.ts                 # the tabs' «Права доступу» pages
  admin-route-definitions.tsx             # createWarehouseRoutes behind «Права доступу»
```

## Tests

- `libs/admin/warehouse/model/src/forms/stock-operations/stock-operation-forms.test.ts`
- `libs/admin/warehouse/model/src/forms/movement-edit/movement-edit-form.test.ts`
- `libs/admin/warehouse/model/src/mappers/movements/movement-labels.test.ts`
- `libs/admin/warehouse/model/src/queries/movements/movement-period.test.ts`
- `libs/admin/warehouse/model/src/forms/item-issue/item-issue-form.test.ts`
- `libs/admin/warehouse/model/src/forms/item-issue/plan-transfer.test.ts`
- `libs/admin/warehouse/model/src/mappers/movements/item-usage-rows.test.ts`
- `libs/admin/warehouse/ui/src/panels/item-fabric/item-fabric-card.component.test.tsx`
- `libs/admin/warehouse/ui/src/panels/item-fabric/item-fabric-plan-table.component.test.tsx`
- `libs/admin/warehouse/ui/src/panels/item-fabric/item-fabric-usage-table.component.test.tsx`
- `libs/admin/warehouse/model/src/queries/stock/fabric-stock-search.test.ts`
- `libs/admin/warehouse/model/src/queries/stock/stock-problems.test.ts`
- `libs/admin/warehouse/model/src/mappers/exports/xlsx-workbook.test.ts`
- `libs/admin/warehouse/data-access/src/mappers/stock/fabric-stock.mapper.test.ts`
- `libs/admin/warehouse/data-access/src/mappers/item/item-fabric.mapper.test.ts`
- `libs/admin/warehouse/data-access/src/mappers/stock/stock-transfer.mapper.test.ts`
- `libs/admin/warehouse/model/src/mappers/transfer/v133-export.test.ts`
- `libs/admin/warehouse/feature/src/components/transfer/stock-transfer-drawer.component.test.tsx`
- `libs/admin/warehouse/feature/src/components/item-issue/item-issue-drawer.component.test.tsx`
- `libs/admin/warehouse/ui/src/tables/movements/fabric-movements-table.component.test.tsx`
- `libs/admin/warehouse/feature/src/pages/stock/fabric-stock-page.component.test.tsx`
- `libs/admin/warehouse/feature/src/pages/movements/fabric-movements-page.component.test.tsx`
- `libs/admin/warehouse/model/src/queries/reports/booking-filters.test.ts`, `libs/admin/warehouse/model/src/queries/reports/hardware-filters.test.ts`, `libs/admin/warehouse/model/src/queries/reports/plan-fact-filters.test.ts`, `libs/admin/warehouse/model/src/queries/reports/report-tables.test.ts`, `libs/admin/warehouse/model/src/mappers/exports/hardware-exports.test.ts`
- `libs/admin/warehouse/data-access/src/mappers/stock/stock-reports.mapper.test.ts`
- `libs/admin/warehouse/feature/src/pages/reports/report-pages.component.test.tsx`
- `apps/admin-react/src/app/router/routes/app-router.integration.test.tsx`, `apps/admin-react/src/app/router/navigation/navigation-config.unit.test.ts`

Focused run: `npx nx test admin-warehouse-model`, `admin-warehouse-data-access`, `admin-warehouse-ui`, `admin-warehouse-feature`.
