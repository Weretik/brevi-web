# Manager tasks: «Завдання менеджерам» and «Мій день › Усі завдання»

**State:** implemented 2026-11-04, Admin React. Specification: [Admin manager tasks](../../specs/admin/tasks/001-manager-tasks/README.md); backend rules R-* in BreviERP `docs/sdd/specs/crm/004-manager-tasks/README.md`. Look: [«Цех»](../../standards/admin/design-system.md).

## Behavior and routes

| Route          | Purpose                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin/tasks` | «Адміністрування › Завдання менеджерам» (page `manager-tasks`): tabs «Завдання» and «Навантаження»                                                                                                             |
| `/crm/tasks`   | «Менеджер сервісу › Завдання» (page `tasks`), also the tab «Усі завдання» of «Мій день»: «На сьогодні», metrics, K2 board; `?task=<id>` opens a task; the old `/crm/my-day?tab=tasks&task=<id>` redirects here |

- «Мої завдання» was merged into «Мій день» (owner, 2026-12-09): «Сьогодні» (`/crm/my-day`, page `my-day`) and «Усі завдання» (`/crm/tasks`, page `tasks`) are two tabs; a tab without view is hidden. Since правка 74 (2026-12-28) the menu also has «Завдання», which opens the same board. Links from the desk and the cards open `/crm/tasks`.
- Tab «Завдання»: metrics, search, filter chips and the table on the full width; a «Менеджер: …» chip shows and clears the manager filter. Tab «Навантаження» (L3): a row per manager with open, overdue, urgent, in progress, done in 7 days, % on time in 30 days and a bar; a row click opens «Завдання» for that manager.
- Whoever has «Завдання менеджерам» (`manager-tasks`, Director and Admin by default; ACC-002) creates, edits and deletes tasks (each by its action) and filter both pages by manager. On the board they see everyone's cards with avatars and can mark cards urgent by dragging.
- A Manager sees own tasks only (the server enforces it), drags cards to «У роботі» or «Виконано», and checks steps in the side panel.
- «Мої завдання» shows every open task and the tasks done in the chosen «Виконані за» period («Цей тиждень» from Monday by default, «Минулий тиждень», «Останній місяць», «Квартал», «Рік», «Усі»); every column is newest added first. The side panel of an open task has a green «Виконано» next to «Закрити»: it marks the task done and closes the panel (client corrections round 2, 2026-11-08).
- Both pages open the same side panel (`ReferenceEditorDrawer`): view with status, steps and history; the form with «Завдання менеджерам». In the view they pick another manager in «Виконавець» to pass the task on at once (saved as an edit; history shows the transfer).
- «Оновити з KeepinCRM» on «Завдання менеджерам» (backend TSK-002 in BreviERP `docs/sdd/specs/crm/009-keepincrm-tasks/README.md`; `POST /api/crm/tasks/keepincrm-import`) is shown only with «Редагувати» on `manager-tasks` (Admin by default). It is locked while the import runs (one request per click), then a line shows «Отримано N: додано N, оновлено N, без змін N, змінені в Brevi N, старі виконані пропущено N, виконавця не знайдено N, прив'язано до клієнтів N, до лідів N.»; the list, board and overview refresh. On 409 (another import runs) or 503 (KeepinCRM failed, nothing changed) the line shows the server's own text. Imported tasks carry a small «KeepinCRM» mark in the table and on board cards (`isFromKeepinCrm`).
- «Нове завдання» and the edit form pick a client and, with «Ліди» view, a lead (правка 74); clearing «Лід» sends `clearLead`. A task about a lead, also a «Подзвонити» one from a lead call (LEAD-001 R-08), shows «Лід» in the side panel with a link to the lead card (`/crm/leads?lead=<id>`) and the company on the board card; own tasks of the day, with «Готово», are also on «Мій день»; see [leads](leads.md).
- Tasks of a client or lead card (правка 74): an open task has «Редагувати» (what to do, details, date, time, comment), «Перенести» (date and time only) and «Виконано». They change the one stored task, so the card, «Мій день» and «Усі завдання» show the same. With «Завдання менеджерам» edit any task is changed as its manager (manager, urgency, steps, client and lead stay); without it only a task the person gave themselves, another one opens read-only with who gave it, and «Виконано» works for it too. The lead card has «Поставити завдання» without a call first: with «Завдання менеджерам» create it asks for «Відповідальний», the lead's owner by default; otherwise it is an own task.
- A director or administrator without the «Менеджер» role may have own tasks: «Редагувати» and «Перенести» keep them as the assignee, the board's form lists them beside the managers, and on a lead they lead themselves «Поставити завдання» makes an own task (правка 74).
- The client card tab «Завдання менеджерам» also lists older tasks the backend linked to the card by company name (BreviERP manager tasks, правка 54); «Історія змін» shows such a link as «Прив’язано клієнта: …».
- The sidebar «Робочий стіл» tile shows «Завдання: прострочено N · терміново M» from the overview, or a neutral line when nothing burns.

## Structure diagram

```mermaid
flowchart LR
  App[admin-react router: use-task-viewer, use-home-hint, RequireRole] --> Feature[tasks feature: pages, drawer, hooks]
  App --> Shell[core shell: «Робочий стіл» tile]
  Feature --> UI[tasks ui: board, table, load, form, details]
  Feature --> Model[tasks model: form, validation, lanes, moves, dates]
  Feature --> DA[tasks data-access: RTK Query]
  Feature --> Clients[clients data-access: client search]
  Feature --> Leads[leads data-access: lead search]
  DA --> Backend[BreviERP /api/crm/tasks]
```

## Code structure

```text
apps/admin-react/src/app/router/
  use-task-viewer.ts               signed-in user → TaskViewer (`manager-tasks` sees all)
  use-home-hint.ts                 task overview → second line of «Робочий стіл»
  admin-route-definitions.tsx      tasksRoutes = createTasksRoutes({ useTaskViewer })
  create-admin-router.tsx          /admin/tasks behind Admin; /crm/tasks: the board behind `tasks`
  admin-route-definitions.tsx      «Мій день» and «Завдання» routes, each inside MyDayWorkspace
apps/admin-react/src/app/slots/my-day/
  my-day-workspace.tsx             tabs «Сьогодні» / «Усі завдання», each its own route and PageRightsScope
apps/admin-react/src/app/slots/tasks/
  lead-tasks-slot.tsx              the tasks of a lead inside the lead card
  legacy-menu.ts                   «Мій день» (my-day or tasks), «Завдання менеджерам»
libs/admin/core/shell/src/navigation/menu/tree/admin-home-tile.tsx   «Робочий стіл» tile (H2)
libs/admin/tasks/
  model/src/
    entities/manager-task.ts       task, lanes, overview, viewer
    entities/tasks-import.ts       result of «Оновити з KeepinCRM»
    entities/card-tasks.ts         the client or lead of a card and what the person may do there
    forms/task-form.ts             side panel values, defaults, due time
    forms/own-task-form.ts, card-task-form.ts   the short form of a card, who may change a task
    validators/                    form rules
    mappers/                       dates, labels, history text, board moves, home hint, import result line
  data-access/src/
    api/                           all /api/crm/tasks endpoints; tasks-import.api.ts: keepincrm-import
    mappers/                       contract → model, form → save input, import result
    errors/                        Ukrainian API messages; the import shows the server text on 409 and 503
  ui/src/
    components/board/              board, lane, card, «На сьогодні»
    components/{metrics,load,status}/ metric strip, workload bar, state pill, «KeepinCRM» mark
    tables/                        server-paged tasks table, «Навантаження» table, tasks of a lead, row buttons
    forms/                         form fields, client and lead pickers, date and time, steps editor
    details/task-details.tsx       view: status buttons, steps, history
    dialogs/task-delete-dialog.tsx
  feature/src/
    tasks.routes.tsx               route factory; returns admin and board routes
    pages/{admin,board}/           «Завдання менеджерам», «Усі завдання»
    components/cards/              tasks of a client card and of a lead card, their dialog
    components/{editor,list,board,notice}/ side panel, filter chips, manager filter, snackbar
    hooks/{editor,list,board,notice}/      panel state and actions, list and «Оновити з KeepinCRM», board and moves, notice
libs/admin/shared/ui/src/keepin-crm/   «Оновити з KeepinCRM» button and import hook (pending lock, result line), shared with deals
```

## Tests

- Model: `mappers/*.unit.test.ts`, `validators/*.unit.test.ts`. Run `npx nx test admin-tasks-model`.
- Data access: `mappers/task.mapper.unit.test.ts`, `mappers/task-import.mapper.unit.test.ts` (import result, server text on 409/503). Run `npx nx test admin-tasks-data-access`.
- UI: `components/board/task-board.component.test.tsx` (lanes, «KeepinCRM» mark). Run `npx nx test admin-tasks-ui`.
- Feature: `components/cards/card-tasks.component.test.tsx` (move, edit, done, read-only, a task from a lead card), `pages/board/task-board-page.component.test.tsx` (own board for a Manager, manager filter for Admin), `pages/admin/manager-tasks-page.component.test.tsx` («Навантаження» row opens filtered «Завдання»), `pages/admin/manager-tasks-import.component.test.tsx` («Оновити з KeepinCRM»: right, pending lock, result line, server text, mark), `hooks/list/use-tasks-import.unit.test.ts` (one import at a time, result line, server text on 409/503). Run `npx nx test admin-tasks-feature`.
- Menu, routes and tile: `apps/admin-react/src/app/router/*.test.ts(x)` and `libs/admin/core/shell/src/layout/admin-layout.component.test.tsx`. Run `npx nx test admin-react -- src/app/router` and `npx nx test admin-core-shell`.
