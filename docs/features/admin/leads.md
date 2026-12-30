# Leads: «Мій день», «Ліди», «Статистика лідів» and «Заявки з сайту»

**State:** implemented 2026-11-08, Admin React. Backend rules R-* and scenarios SC-* in BreviERP `docs/sdd/specs/crm/006-leads/README.md` (LEAD-001); contract [`crm/leads.openapi.yaml`](../../contracts/openapi/openapi.json). Look: [«Цех»](../../standards/admin/design-system.md); the split into «Мій день» and one «Ліди» table was approved by the owner on 2026-12-09 (BreviERP branch `feat/leads-my-day-split`).

An AI fills the Google Sheet «Лиды Brevi», and leads also come from KeepinCRM and from «Додати ліда». BreviERP reads the sheet and then KeepinCRM every weekday morning (the 09:00 sync job) and on «Синхронізувати зараз»; managers take leads, call them and record results here instead of the sheet.

## Behavior and routes

| Route                | Page key        | Default rights             | Purpose                                                                                                                                             |
| -------------------- | --------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/crm/my-day`        | `my-day`        | Admin, Manager: view, edit | «Менеджер сервісу › Мій день»: tab «Сьогодні» (own leads and tasks of today or a chosen day); the tab «Усі завдання» is `/crm/tasks` (page `tasks`) |
| `/crm/leads`         | `leads`         | Admin, Manager: view, edit | «Менеджер сервісу › Ліди»: one table of all leads and the lead card                                                                                 |
| `/admin/leads`       | `lead-stats`    | Admin: view, create, edit  | «Адміністрування › Статистика лідів»: «Зведення», «Довідники»                                                                                       |
| `/crm/site-requests` | `site-requests` | Admin, Manager: view, edit | «Менеджер сервісу › Заявки з сайту» (LEAD-002)                                                                                                      |

- «Мій день» shows one day (правка 74): the calendar «День» in the header picks any past or future date (`?date=yyyy-mm-dd`, today without it), «Сьогодні» leads back. The blocks list every own task due that day; a done one is checked, struck through and not counted. Open tasks of other days past their time are apart in «Прострочені завдання», shown only when there are any.
- «Мій день» (`GET /api/crm/my-day?date=`): the header with the date and today's calls, «Прострочено N» only when something is late, and «Набрати вільних лідів · N» (`/crm/leads?scope=free`). Four blocks in two columns (one on a narrow screen): «Мої ліди — ще не оброблені» (company, «ще не дзвонили» / «передзвонити сьогодні о HH:mm» / «прострочено» in red, the phone, «Дзвонити» opens the lead card in place, `?lead=<id>`); «Завдання від керівника» (`FromManager`); «CRM: по клієнтах і лідах» (`Crm`: «Лід» opens the lead card, «Клієнт» links to `/crm/counterparties/clients/<id>`); «Мої нагадування собі» (`Own`) with the form «Що зробити?» + day (today by default, due 18:00 or the end of the day) + «Додати» (`POST /api/crm/my-day/tasks`, `my-day` edit). The checkbox of a task is «Готово» of the task board (`PUT /api/crm/tasks/{id}/status`, `tasks` edit), one at a time. Each block has a plain empty line; there are no «all OK» badges.
- «Ліди»: no tabs. Search, chips «Вільні / Мої / Усі» with counts kept in `?scope=free|mine|all` (a manager starts on «Вільні»), the source filter «Усі джерела / Таблиця / KeepinCRM / Вручну» and «Додати ліда» (`leads` edit). The server-paged table has «№» (sheet row or «—»), «Назва» (company, region · industry and the source when it is not the sheet), «Менеджер», «Телефон» (the first phone, a `tel:` link) and «Коментар · результат дзвінка» (the last result as a pill: talk, offer, client green; callback amber; closed red; retry grey; then the comment). A row opens the lead card (`?lead=<id>`; old links from the task board and the desk keep working).
- «Менеджер» (`PUT /api/crm/leads/{id}/owner` with the version; options from `GET /api/crm/leads/managers`): «— вільно —» is grey, a name bold, the viewer's own name on the soft orange. A manager may take a free lead for himself or free his own, other options are disabled; Admin sets any manager or frees any lead; without `leads` edit the select is locked. A refusal (403, 409) shows the server's words in the snackbar and the list reloads. One change at a time.
- Lead card (`ReferenceEditorDrawer`): № · category · source, the company, the «Менеджер» select, the next contact pill, the phone (the main call button) and e-mail; «Записати дзвінок» with the result buttons of «Довідники», the next contact with quick picks («Завтра», «Через 3 дні», «Через тиждень»), a comment and «Зберегти» (needs `leads` edit, an owner and an open lead); «З таблиці» (signal, why 50+ units, what to offer, the rest of the row and the comment of a manual lead); the history of calls. A result with a next contact makes the server create the task «Подзвонити: …» in «Мій день › Усі завдання» (R-08); the task links back with «Відкрити картку ліда».
- The lead card also has «Завдання» with «Поставити завдання» and the lead's tasks; see [manager tasks](tasks.md). The app gives it to the card (`renderLeadTasks`), so leads do not depend on the tasks feature. With «Бачить» on `correspondence` the same place also shows «Листування»: letters with every e-mail of the lead; see [letters](correspondence.md).
- «Клієнт» in the lead card (BreviERP [LEAD-003](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/crm/010-lead-to-client/README.md)): «Перетворити на клієнта» for any lead without a client card (`leads` edit), whatever its stage or manager. A lead closed by an old «Перенесено в CRM» says that it has no card and is converted the same way, by hand. The window replaces the lead card and closing it leads back:
  - «ЄДРПОУ / ІПН» (optional) and the matching client cards with what matches (`GET /api/crm/leads/{id}/client-matches`). Nothing is chosen for the person; a card not in use cannot be chosen. No match means a new card.
  - «Створити нову картку» is off when the same company already has a card, and beside a similar one it needs «Це інша компанія». The server checks both again.
  - «Відповідальний менеджер» only for a lead without one. A responsible already in the chosen card stays (temporary decision D-1 of the spec, changed on the server).
  - `POST /api/crm/leads/{id}/convert` with one `requestId` per attempt and the lead version. A refusal shows the server's words and reads the lead and the matches again.
  - A converted lead shows the client link, the date and who did it; its «Менеджер» is locked, calls are closed, and the table marks it «Клієнт».
- «Історія ліда» in the client card (`CustomerLeads`, `GET /api/crm/leads/by-customer/{customerId}`, `leads` view): the note and calls of the leads this client came from, on «Огляд», only when there are any. Their tasks are in the tab «Завдання менеджерам».
- «Додати ліда» (`POST /api/crm/leads`, side panel): Назва*, Телефон*, Email, Регіон, Галузь, Кому дзвонити, Коментар and «Взяти собі» (on for a manager). Messages are in Ukrainian; a duplicate company (409) shows the server's «Лід «X» уже є (№ N).». A saved lead opens in its card.
- Repeated submits: the call, «Додати ліда» and «Перетворити на клієнта» send one `requestId` per attempt, reused on a retry and renewed after a success or a change of the values; every mutation has a pending lock.
- «Зведення» (`lead-stats` view): period chips, metric strip, managers table, call results, industries × categories, the last sync of the sheet and of KeepinCRM; only a failed sync shows as a problem. «Синхронізувати зараз» needs `lead-stats` create (Director and Admin by default); its notice lists what the sheet gave and what KeepinCRM gave (`keepin`) or why it was not read.
- «Заявки з сайту» (BreviERP LEAD-002, contract [`crm/site-requests.openapi.yaml`](../../contracts/openapi/openapi.json)): what visitors sent from the site form «Заявка». Chips «Нові та в роботі / Мої / Закриті / Усі» with counts, the server-paged table (time, phone, what and how many, a file mark, manager, state; only a failed Telegram send is marked), and the side panel with the phone link, the file, a note and «Беру», «Готово», «Не заявка», «Повернути в нові». Anyone with `site-requests` edit takes a free request; the owner or Admin closes or frees a taken one (R-05). The bot posts each request to the groups ticked «Надсилати сюди заявки з сайту» in «Нагадування › Чати Telegram».
- «Довідники» (`lead-stats` edit): call results (name, what it does, retry days, order, shown to managers) and category descriptions, edited in the side panel.
- The manager desk keeps its «Черга дзвінків» on the old `GET /api/crm/leads/my-day`; see [dashboard](dashboard.md).

## Structure diagram

```mermaid
flowchart LR
  App[admin-react router: use-lead-viewer, legacy-menu, RequirePageAccess] --> Feature[leads feature: pages, drawers, hooks]
  Feature --> UI[leads ui: card, my-day blocks, table, forms, stats, references]
  Feature --> Model[leads model: entities, labels, contacts, owner rules, my-day rules, validation]
  Feature --> DA[leads data-access: RTK Query]
  Feature --> Tasks[tasks data-access: task status]
  DA --> Backend[BreviERP /api/crm/my-day, /api/crm/leads, /api/crm/lead-stats]
```

## Code structure

```text
apps/admin-react/src/app/router/
  use-lead-viewer.ts               session → LeadViewer (edit, Admin), LeadStatsViewer (edit, sync), SiteRequestViewer
  admin-route-definitions.tsx      createLeadsRoutes(...) inside RequirePageAccess
  legacy-menu-work.ts              «Мій день» (my-day), «Ліди» (leads), «Заявки з сайту» (site-requests)
  legacy-menu-admin.ts             «Статистика лідів» (lead-stats)
libs/admin/leads/
  model/src/
    entities/                      lead.ts (lead, call, query, viewers), lead-client.ts (client, matches, conversion), lead-stats.ts (stats, sync, results), my-day.ts, site-request.ts
    forms/                         call form, call result form, new lead form, own task form
    validators/                    call and call result rules; new lead and own task rules
    mappers/leads/                 labels and outcome tones, contacts and first phone, owner rules, sync summary, site-request-rules
    mappers/conversion/            conversion form rules; match reasons, old mark note, client card address
    mappers/day/                   dates and stats periods; my-day rules (lead note, task groups, own task due)
  data-access/src/
    api/leads/                     leads-base-api.ts (tags), leads.api.ts (list, lead, call, create), lead-owner.api.ts, lead-client.api.ts
    api/pages/                     the other pages: my-day.api.ts, lead-settings.api.ts, site-requests.api.ts
    mappers/                       contract → model (lead, lead client, lead stats, my day), form → input
    errors/                        Ukrainian API messages (server words for 403, 409, 422, 503)
  ui/src/
    components/card/               lead card header, «Менеджер» select, contacts, info, call history, matching client cards
    components/my-day/             block, lead row, task row, own reminder form
    components/status/             tone pill, result pill, site-request pill
    forms/                         call form, call result fields, new lead fields
    tables/leads/                  server-paged «Ліди» and «Заявки з сайту»
    tables/stats, components/stats metric strip, managers, results, industries, sync card
    components/references/         call results and categories lists
  feature/src/
    leads.routes.tsx               route factory: /crm/my-day, /crm/leads, /admin/leads, /crm/site-requests
    pages/work/                    «Мій день» and «Ліди»
    pages/{stats,site-requests}/   «Статистика лідів», «Заявки з сайту»
    components/leads/              list with filters, lead card drawer and its call section, «Додати ліда» drawer
    components/conversion/         «Клієнт» of the lead card, the conversion window, «Історія ліда» for the client card
    components/my-day/             header with the calendar, overdue tasks and the four blocks
    components/{stats,references,notice,site-requests}/ tabs, side panels, snackbar
    hooks/leads/                   ?lead= param, list, owner change, card, call form, new lead
    hooks/conversion/              the conversion window and its matches
    hooks/my-day/                  the chosen day (`?date=`), its tasks with «Готово», own reminder form
    hooks/{stats,references,notice,site-requests}/ page state and actions
```

## Tests

- Model: `mappers/**/*.unit.test.ts` (outcome tones, first phone, owner rules, sync summary, my-day rules, conversion rules), `validators/*.unit.test.ts`. Run `npx nx test admin-leads-model`.
- Data access: `mappers/lead.mapper.unit.test.ts`, `mappers/lead-client.mapper.unit.test.ts`, `mappers/my-day.mapper.unit.test.ts`, `errors/lead-api-error.unit.test.ts`. Run `npx nx test admin-leads-data-access`.
- UI: `forms/lead-call-form.component.test.tsx`, `tables/leads/leads-table.component.test.tsx` (columns, «Менеджер» enable rules), `components/my-day/my-day-rows.component.test.tsx`. Run `npx nx test admin-leads-ui`.
- Feature: `pages/work/my-day-page.component.test.tsx` (blocks, overdue chip, «Дзвонити», «Готово», own reminder), `pages/work/leads-page.component.test.tsx` (scope and source, owner change and refusal, lead card and call with one request id), `components/conversion/*.component.test.tsx` (new card, chosen card, «Це інша компанія», manager, request id, converted and old leads, «Історія ліда»), `pages/work/new-lead.component.test.tsx` (required fields, duplicate, request id), `pages/stats/lead-stats-page.component.test.tsx`. Run `npx nx test admin-leads-feature`.
- Menu and routes: `apps/admin-react/src/app/router/**/*.test.ts(x)`. Run `npx nx test admin-react -- src/app/router`.
