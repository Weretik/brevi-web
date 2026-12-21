# Admin: Бухгалтерія

**Status:** stage 1 («Рахунки і каси», «Категорії»), stage 2 («Огляд», «Операції», «Перекази», archive «Домашня бухгалтерія», balances) stage 3 («Контрагенти», «Потребують перевірки») stage 4 (files of operations) implemented 2026-11-05 stage 5 («Перенесення архіву») 2026-11-08 and stage 6 («Виписки банку») stage 7 («Відкотити виписку») stage 8 («Звіти», «Журнал змін», «Резервна копія») and stage 9 («Фінанси» in the client and supplier cards, payment links of «Рахунки на закупку») 2026-11-08; the pages were restyled the same day from the approved [mockup](https://claude.ai/artifact/AotN13KWseQLXkcTX2qoau). Backend decisions and later stages are in the BreviERP specification `docs/sdd/specs/accounting/001-finance`; the consumed contract is [backend/accounting](../../contracts/openapi/openapi.json).

The «Бухгалтерія» menu group follows the «Права доступу» key `accounting` (the director by default): every item has `access: 'accounting'` and the routes are inside `RequirePageAccess`. The backend checks the same key (policy `access:accounting`).

**«Фінанси» in the cards (stage 9).** `CounterpartyFinance` (exported by `@admin/accounting/feature`) is the tab «Фінанси» of the client card (`/crm/counterparties/clients/:id?tab=finance`) and of the viewed supplier card («Контрагенти → Постачальники»). It lists the active income and expense with that counterparty (`GET /api/accounting/transactions` with `counterpartyKind` and `counterpartyId`: the client's public id, the supplier's number), newest first, 50 per page, with totals per currency (zero hryvnias when there are none), the «Поточний облік» / «Домашня бухгалтерія» tabs and «З» / «По» applied on «Показати». Transfers are not here. A row opens the same panel as «Операції» (view, edit, «Анулювати»). The tab is part of the `accounting` key: the app passes `useCanSeeFinance` (`canUseAccounting`) to `createCounterpartiesRoutes`, and without the right the tab and `?tab=finance` are ignored.

`/accounting/legacy-import` «Перенесення архіву»: the one-off move of the old Calculator «Фінанси». «Обрати finance.json» gzips the file in the browser (about 40 MB → 3 MB, so it fits the request limit) and the server only checks it. The report shows the errors that stop the move (the first 100 and «і ще N»), warnings, «Що переноситься» per kind (in the file, to add, moved earlier, left out) with how clients and suppliers were found in Brevi, «Суми у файлі» by area and kind, and «Залишки після перенесення» (on 30.09, on 01.10, now) where only a missing confirmed balance or a difference is marked. «Перенести» appears only without errors and with something to add, asks first, and refreshes every list of «Бухгалтерія»; a second run adds only what is missing.

`/accounting/statements` «Виписки банку»: pick an active bank account or card (one is picked by itself) and «Завантажити виписку» (XLSX, XLS or CSV up to 12 МБ, checked before sending). The server reads the file into a preview and the page opens it; the same file of the same account opens the statement uploaded before with a note. «Історія виписок» lists the last 100 uploads with the account, period, line count and what was booked; only a statement not booked yet is marked «Не проведено».

`/accounting/statements/:id` one statement: «Буде проведено» (operations with income and expense sums, transfers), chips by line state with counts («Помилки», «Дублікати», «Оберіть клієнта» — the payer's code or name fits several clients, so the line is not booked until the client is chosen, «Без категорії», «Новий контрагент», «Перекази», «Готові до проведення»), and the lines 100 per page from the server. A line shows who it is with (the picked counterparty, a one-off name, the own account of a transfer, or the bank name with ЄДРПОУ), the purpose or the error, category and signed amount; only problems are marked («Помилка», «Схоже на дублікат», «Уже в обліку», «Без категорії», «Новий контрагент»). «Проводити» switches a line in the table (a probable duplicate starts off; an error or a record already in the books cannot be switched on). The pencil or a click opens the side panel: the bank data read-only with the reason of the problem, then counterparty or «Разовий контрагент», category, description, note and «Проводити»; a transfer has only the note and «Проводити». «Провести виписку» asks first, sends the version the page loaded and refreshes the journals, balances and counterparties; a booked statement is read-only and points to «Потребують перевірки». «Відкотити виписку» on a booked statement asks first with what it will do (operations and transfers to cancel, how many were changed by hand after the booking, how many are cancelled already, unused new counterparties go to the archive) and turns the statement into a preview that can be booked again.

`/accounting/accounts` «Рахунки і каси»:

- header with «Додати рахунок», search by name, IBAN (spaces ignored) or note, chips «Активні / Без залишку на 01.10 / Архів» with counts;
- «Цех» table: name, type, IBAN, and «Залишок на 01.10». A confirmed balance shows the amount; a missing one shows only the problem pill «Не підтверджено». Active accounts carry no badge;
- the row menu opens the side panel (`ReferenceEditorDrawer`): view with the account, the balance on 01.10 (who and when confirmed), «Підтвердити залишок» / «Змінити залишок» / «Скасувати підтвердження», «Історія змін» and «Перенести в архів» / «Відновити з архіву»; «Редагувати» and «Додати рахунок» open the form. Money is typed as «62 546,40» and sent in kopecks;
- the table also shows «Поточний залишок» and «Домашня бухгалтерія» (legacy balance); the view has a «Залишки» section;
- «Видалити» asks first; an account with operations or transfers can only be moved to the archive (the backend answers 409). The log keeps the last snapshot. Every change sends the version the panel opened; if someone saved first, the panel stays open with the backend reason.

`/accounting/categories` «Категорії»:

- tabs «Поточний облік з 01.10.2026» and «Домашня бухгалтерія до 01.10.2026» (`?tab=archive`), chips «Витрати / Надходження» with counts, search that keeps the root of a matching subcategory;
- the table lists each root with its subcategories right under it (sorting off);
- the side panel: view with «Додати підкатегорію» (on a root) and «Історія змін»; the form has the direction and «Входить у» (root or one of the active roots) only when creating;
- deleting a root warns that its subcategories go with it; a category already used in operations is switched off instead (pill «Вимкнена»).

`/accounting/overview` «Огляд»: quick periods («Листопад», «Жовтень», «З 01.10», «Свій період…») and a «Домашня бухгалтерія» switch; a warning line with the review count split by reason and «Перевірити →» (only when something waits); one strip with «Залишок зараз», «Надходження», «Витрати» (with operation counts) and «Різниця»; «Залишки рахунків» with the account kind, where only accounts without a balance on 01.10 get a problem mark; «Куди пішли гроші» — the five largest expense root categories of the period as bars and the rest in one line.

`/accounting/transactions` «Операції» and `/accounting/transfers` «Перекази»:

- both share the area tabs (`?tab=archive` for «Домашня бухгалтерія», which opens on its own period ending the day before 01.10), a search field, quick periods and (operations) «Усі / Надходження / Витрати» applied at once, «Ще фільтри» (account, category, amounts, cancelled) applied on «Застосувати», server paging (50) and sorting, and one line of totals of the whole selection;
- operations: date, «Опис і контрагент» (description, and under it the counterparty with «Клієнт», «Постачальник», «Фінансовий» or «Разовий»; pills «Перевірити контрагента», «Немає в довіднику», «Анульовано»), «Категорія › Підкатегорія» or «Без категорії», account, signed amount; the side panel creates, edits («Зберегти і додати ще» keeps account and date) and cancels with the opened version;
- the «Контрагент» field searches finance counterparties, clients and suppliers in one list grouped by kind (an unconfirmed one carries «Не підтверджено»); «Додати «X» як фінансового контрагента» creates a confirmed one and picks it; a picked counterparty fills an empty category with its default; the switch «Разовий контрагент» replaces the field with a name for this operation only (the two never go together); a client has «Юрособа» under it ([CP-004](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/counterparties/004-customer-legal-entities/README.md): the only legal entity is chosen by itself, among several the person chooses), shown in the row, the details, the statement line and «Перевірити»;
- «Файли» in the view of an operation: PDF, JPG or PNG up to 10 МБ, several at once (each is checked before sending and the server checks the content), «Відкрити» in a new tab through the session (the files are private, never a public link), «Видалити» after a confirmation; a cancelled operation only shows its files. «Історія змін» names the added or removed file. While the storage is not set up the server answers «Сховище файлів бухгалтерії ще не налаштоване»;
- transfers: from / to account, amount; a transfer between accounts of different currencies is refused before saving.

`/accounting/counterparties` «Контрагенти»:

- chips «Фінансові / Клієнти / Постачальники / Разові» with counts for the same search (`?tab=clients|suppliers|oneoffs`), «Показати архівні», search by name, other names, ЄДРПОУ or IBAN, 50 rows per page from the server;
- «Фінансові»: name with other names, ЄДРПОУ, default category, operation count, «Оборот з 01.10» (incomes minus expenses of the current books); only «Не підтверджено» and «Архів» are marked. The side panel shows the record and its history with «Підтвердити» (moves its operations out of review), «Обʼєднати з іншим» (a dialog picks the counterparty that keeps the operations), «Архівувати» / «Відновити»; the form has ЄДРПОУ/ІПН, IBAN, name in the bank, other names one per line, a default category of the current books and auto-apply (only for a confirmed one). «Додати контрагента» creates an unconfirmed one;
- «Клієнти» and «Постачальники» are read-only here with their operation count and turnover; a row opens the client card or «Менеджер сервісу → Контрагенти → Постачальники»;
- «Разові»: operations with a one-off name of both areas; the row menu «Зробити постійним» creates a confirmed finance counterparty for that operation only; «Переглянути» opens «Перевірка операції».

`/accounting/review` «Потребують перевірки»: active operations of the current books without a category or with an unconfirmed finance counterparty (they already count in balances), one card each, filtered by «Усі / Без категорії / Новий контрагент». A card changes only the counterparty, category and subcategory (date, account and amount stay) and saves on «Підтвердити»; an unconfirmed counterparty is refused until «Підтвердити контрагента» right in the card. «Запамʼятати: наступні операції «X» одразу в «Y»» (on by default, finance counterparties only) makes the category the counterparty's default with auto-apply. «Огляд» shows the count of such operations with a «Перевірити» link.

`/accounting/reports` «Звіти»: pick the report («Зведений», «Структура витрат», «За категоріями», «За рахунками», «За контрагентами», «Журнал операцій»; a line under it says what it answers), the period (this month of the current books at first), the area or the whole books, and optionally an account, a type, a root category (switched-off ones too) and a counterparty. «Сформувати звіт» fixes the settings: editing the form later changes neither the table nor its CSV. Above the table: the period and totals per currency (operations, income, expense, difference; transfers never count). «Структура витрат» shows each root with its subcategories indented and their share; «За рахунками» adds transfers to and from the account and the net movement; «Журнал операцій» shows the first 100 and warns when more exist. «Завантажити CSV» downloads the same report for Excel (up to 50 000 operations). «Резервна копія» downloads every finance record as one JSON file `brevi-finance-YYYY-MM-DD.json`.

`/accounting/audit` «Журнал змін»: every change of accounts, categories, operations, transfers and counterparties, newest first, 50 per page from the server, filtered by kind of record and action. A row shows when (Kyiv time), the record (its name, or date, sum and description) and its kind, the action and who; a click opens the side panel with each field that changed, its old and new value.

## Structure diagram

```mermaid
flowchart LR
  App["admin-react: RequireRole canUseAccounting, legacy menu"] --> Routes["accounting/feature: accountingRoutes"]
  Routes --> Pages["pages: accounts, categories, overview, transactions, transfers, counterparties, review, legacy import, statements"]
  Pages --> Drawers["components: account, category, operation, counterparty, review, statement line drawers"]
  Drawers --> Hooks["hooks: editors with version, journal, choices, counterparty search, review"]
  Pages --> UI["accounting/ui: grids, forms, details, history"]
  UI --> RefUI["references/ui: ReferenceDataGrid, ReferenceEditorDrawer"]
  Hooks --> DataAccess["accounting/data-access: RTK Query"]
  DataAccess --> Model["accounting/model: entities, money, forms, filters, tree"]
  DataAccess --> API["BreviERP /api/accounting"]
```

## Code structure

```text
libs/admin/accounting/
├── model/src/entities/{accounts,categories,history,settings}/   # account, category, log entry, cutover date
├── model/src/entities/{movements,transactions,transfers,overview}/ # operations, transfers, totals, overview
├── model/src/entities/attachments/finance-attachment.ts            # file of an operation, types, 10 МБ
├── model/src/entities/import/legacy-finance-import.ts             # report of «Перенесення архіву», kind and movement labels
├── model/src/validators/attachments/finance-attachment-validation.ts # check of a picked file
├── model/src/entities/statements/bank-statement.ts                # statement, line, states and labels, file check, period
├── model/src/forms/statements/bank-line-form.ts                   # line form values ↔ request body
├── model/src/entities/counterparties/finance-counterparty.ts      # kinds, tabs, counterparty, choice, row label
├── model/src/mappers/money/finance-money.ts                       # «62 546,40» ↔ kopecks, dates
├── model/src/forms/{accounts,...,transfers}/                     # form values ↔ request bodies
├── model/src/validators/{accounts,...,transfers}/                # field limits shared with BreviERP
├── model/src/queries/accounts/finance-account-filters.ts         # chips and search
├── model/src/queries/categories/finance-category-tree.ts         # root + subcategory rows, parents
├── model/src/queries/journal/finance-journal-filters.ts          # area tabs, journal filters → query params
├── model/src/queries/overview/finance-overview-periods.ts        # quick periods «Листопад», «З 01.10»
├── model/src/mappers/text/finance-{count,file-size}.ts           # «3 операції», «245 КБ»
├── model/src/queries/counterparties/finance-counterparty-filters.ts # `?tab=`, search → query params
├── data-access/src/api/{accounts,...,overview}/                  # endpoints; accounting.api.ts joins them
├── data-access/src/validators/accounting-response.ts             # runtime response checks
├── data-access/src/mappers/accounting.mapper.ts                  # response → model
├── data-access/src/mappers/accounting-movement.mapper.ts         # operations (with counterparty), transfers, overview
├── data-access/src/mappers/accounting-counterparty.mapper.ts     # counterparty pages and choices
├── data-access/src/api/attachments/finance-attachment-endpoints.ts # list, upload (multipart), delete
├── data-access/src/mappers/accounting-attachment.mapper.ts       # files of an operation
├── data-access/src/api/receivables/                               # REC-001: debt start date, client settlement, opening debt
├── data-access/src/mappers/ledger/accounting-receivables.mapper.ts # policy, settlement, opening balance
├── model/src/entities/receivables/                                # their types and the opening-debt form (used by the client card)
├── data-access/src/api/import/legacy-finance-import-endpoints.ts  # check or move of finance.json (gzip, multipart)
├── data-access/src/files/compress-finance-file.ts                # gzip in the browser
├── data-access/src/api/statements/bank-statement-endpoints.ts     # history, upload (multipart), one statement, line, book
├── data-access/src/mappers/accounting-statement.mapper.ts         # statements and lines
├── data-access/src/mappers/accounting-import.mapper.ts           # import report
├── data-access/src/files/finance-attachment-content.ts           # file content with the session (blob)
├── data-access/src/errors/accounting-api-error.ts                # keeps backend reasons (409)
├── ui/src/tables/{accounts,...,overview,counterparties}/         # «Цех» grids, balances, counterparties, parties
├── ui/src/forms/{accounts,categories,transactions,transfers}/   # account, balance, category, operation, review, transfer forms
├── ui/src/forms/transactions/finance-{category,counterparty}-fields.tsx # shared by the operation and review forms
├── ui/src/forms/counterparties/                                  # counterparty form, counterparty picker, «Юрособа» of a client
├── ui/src/forms/overview/finance-period-form.tsx                 # «Свій період…»
├── ui/src/details/{accounts,...,transfers,counterparties}/       # read-only views in the side panel
├── ui/src/components/attachments/finance-attachment-list.tsx     # «Файли»: open, add, delete
├── ui/src/components/import/legacy-import-report.tsx             # errors, warnings, counts, totals, balances of the move
├── ui/src/components/{history,status,journal,overview}/          # history, problem pill and warning line, filters, segmented buttons, totals line, overview strip, «Куди пішли гроші»
├── ui/src/dialogs/finance-{delete,merge}-dialog.tsx               # confirmations, «Обʼєднати»
├── ui/src/tables/statements/bank-{statements,lines}-grid.tsx      # «Історія виписок», lines with «Проводити»
├── ui/src/forms/statements/bank-line-form.tsx                     # «Як провести» of a line
├── ui/src/details/statements/bank-line-details.tsx                # bank data of a line and its problem
├── model/src/entities/reports/finance-report.ts                    # report kinds, labels and hints, rows, totals, file names
├── model/src/queries/reports/finance-report-filters.ts            # «Звіти» form → query params, roots, period check
├── model/src/entities/audit/finance-audit.ts                      # «Журнал змін» entry, kind labels, changed fields
├── data-access/src/api/reports/finance-report-endpoints.ts        # report, change log
├── data-access/src/mappers/accounting-report.mapper.ts            # report and change log pages
├── data-access/src/files/finance-report-files.ts                  # CSV of a report, backup JSON (blob with the session)
├── ui/src/forms/reports/finance-report-form.tsx                   # «Звіти» settings
├── ui/src/tables/reports/finance-report-grid.tsx                  # columns by report kind
├── ui/src/components/reports/finance-report-totals.tsx            # totals line of a report
├── ui/src/tables/audit/finance-audit-grid.tsx, ui/src/details/audit/finance-audit-changes.tsx # change log, what changed
└── feature/src/
    ├── accounting.routes.tsx                                     # accounts, categories, overview, transactions, transfers, counterparties, review, legacy import, statements, reports, audit
    ├── pages/statements/, components/statements/bank-line-drawer.tsx, hooks/statements/ # «Виписки банку», statement, line panel
    ├── pages/reports/, hooks/reports/, hooks/files/save-finance-file.ts # «Звіти», downloads
    ├── pages/audit/, components/audit/finance-audit-drawer.tsx, hooks/audit/ # «Журнал змін», entry panel
    ├── pages/{accounts,...,transfers,counterparties,review}/     # pages
    ├── components/{accounts,...,transfers,counterparties,review}/ # side panels; review cards
    ├── components/journal/                                       # area tabs, quick bar (search, periods, type, «Ще фільтри»)
    ├── hooks/                                                    # editors, journal, choices, settings, files of an operation, archive move
    └── testing/{render.tsx,finance-api-stub.ts}                  # render with the API store, stubbed API
libs/admin/core/auth/src/session/store/session-user.ts                  # canUseAccounting
apps/admin-react/src/app/router/{create-admin-router.tsx,legacy-menu.ts,admin-route-layout.tsx}
```

`libs/admin/references/ui` `ReferenceDataGrid` and its row menu accept text ids (uuid) as well as numbers.

## Tests

`npx nx test admin-accounting-feature`, `admin-accounting-ui`, `admin-accounting-data-access`, `admin-accounting-model`, and `npx nx test admin-react -- navigation-config`:

- `feature/src/pages/accounts/finance-accounts-page.component.test.tsx` — problem pill only for a missing balance, archive chip, create in kopecks, confirm the balance with the opened version;
- `feature/src/pages/accounts/finance-accounts-page.component.test.tsx` also checks that an account with movements offers only the archive;
- `feature/src/pages/categories/finance-categories-page.component.test.tsx` — root with subcategories, direction and area switch, subcategory from the root panel, delete warning;
- `feature/src/pages/overview/finance-overview-page.component.test.tsx` — warning line with reasons, period figures and counts, «Куди пішли гроші», problem mark only without the balance on 01.10, quick period and area switch;
- `feature/src/pages/transactions/finance-transactions-page.component.test.tsx` — signed amounts and totals, expense in kopecks with a subcategory, cancel with the version, archive period, quick type and «Ще фільтри», quick period and typed search, files of an operation (list, a wrong file refused before sending, multipart upload, delete after a confirmation);
- `feature/src/pages/transfers/finance-transfers-page.component.test.tsx` — totals, currency mismatch refused before saving;
- `feature/src/pages/transactions/finance-transactions-page.component.test.tsx` also: a picked counterparty brings its default category, a typed name becomes a confirmed finance counterparty, the only legal entity of a client is saved with the operation;
- `feature/src/pages/counterparties/finance-counterparties-page.component.test.tsx` — «Не підтверджено» only on unconfirmed rows, «Підтвердити» with the version, create with other names, «Зробити постійним», read-only suppliers;
- `feature/src/pages/review/finance-review-page.component.test.tsx` — `needsReview` cards and the reason filter, an unconfirmed counterparty refused until «Підтвердити контрагента», review body with the version and `rememberCategory`;
- `model/src/validators/counterparties/finance-counterparty-validation.unit.test.ts`, `data-access/src/mappers/accounting-counterparty.mapper.unit.test.ts`;
- `model/src/queries/overview/finance-overview-periods.unit.test.ts`, `model/src/mappers/text/finance-count.unit.test.ts`, `model/src/queries/journal/finance-journal-filters.unit.test.ts`, `model/src/validators/transactions/finance-transaction-validation.unit.test.ts`, `data-access/src/mappers/accounting-movement.mapper.unit.test.ts`;
- `model/src/mappers/money/finance-money.unit.test.ts`, `model/src/validators/accounts/finance-account-validation.unit.test.ts`, `model/src/queries/categories/finance-category-tree.unit.test.ts`;
- `data-access/src/mappers/accounting.mapper.unit.test.ts`, `ui/src/components/history/finance-history-list.component.test.tsx`;
- `feature/src/pages/import/legacy-finance-import-page.component.test.tsx` — a check first (`dryRun=true`), counts, links, difference and warnings, «Перенести» after a confirmation sends multipart with `dryRun=false`; errors listed with «і ще N» and no move; `data-access/src/mappers/accounting-import.mapper.unit.test.ts`;
- `feature/src/pages/statements/bank-statements-page.component.test.tsx` — history, account choice without a cash desk, multipart upload opens the statement, a wrong file refused before sending; `bank-statement-page.component.test.tsx` — problems and state counts, «Проводити» in the table, the side panel body, «Провести виписку» with the version after a confirmation, a booked statement read-only, «Відкотити виписку» with the version after a confirmation; `model/src/forms/statements/bank-line-form.unit.test.ts`, `data-access/src/mappers/accounting-statement.mapper.unit.test.ts`;
- `feature/src/pages/reports/finance-reports-page.component.test.tsx` — the report only on «Сформувати звіт» with its query and totals, CSV with the applied settings, expense structure with subcategories and share, the cut-journal warning, a reversed period refused, the backup download; `model/src/queries/reports/finance-report-filters.unit.test.ts`, `data-access/src/mappers/accounting-report.mapper.unit.test.ts`;
- `feature/src/pages/audit/finance-audit-page.component.test.tsx` — rows, the side panel with changed fields only, the kind filter; `model/src/entities/audit/finance-audit.unit.test.ts`;
- `feature/src/components/counterparties/counterparty-finance.component.test.tsx` — the operations of one counterparty with the period on «Показати», zero totals and the empty label for a supplier, a reversed period refused; `model/src/queries/counterparties/finance-counterparty-filters.unit.test.ts`;
- the feature tests pin `Date` to 2026-11-05 (`feature/src/test-setup.ts`), the day the API stub answers, so they do not depend on the day they run;
- `apps/admin-react/src/app/router/navigation/navigation-config.unit.test.ts` — the group only for the director.
