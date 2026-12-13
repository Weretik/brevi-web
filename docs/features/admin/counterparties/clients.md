# Клієнти та контакти

**Стан:** клієнти з KeepinCRM, Admin React. Екрани КП, PDF, листів, архіву та індивідуального пошиття від Codex видалено 2026-11-04; нові КП описані в [«КП»](../quotes.md). Історія рішень: [CRM-001](../../../specs/admin/clients/001-clients-quotes-custom-sewing/README.md).

## Поведінка і маршрути

| Маршрут                                                        | Призначення                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/crm/counterparties`                                          | Вкладка «Клієнти» (за замовчуванням) сторінки «Менеджер сервісу → Контрагенти» ([картка](README.md)): клієнти з KeepinCRM, серверний пошук, фільтр активності, URL-пагінація; новий клієнт додається кнопкою «Додати клієнта» у боковій панелі (`CustomerCreateDrawer`), з перевіркою схожих, без автозлиття                                                                 |
| `/crm/counterparties/clients/:customerId`                      | Картка клієнта «Огляд і вкладки» ([020](../../../specs/admin/references/020-counterparty-cards/README.md)): шапка «Контрагенти · Клієнти», один період на всі вкладки (`?period=&from=&to=`), «Огляд», «КП», «Завдання в цех», «Завдання менеджерам», «Розрахунки вишивки», «Угоди», «Дзвінки», «Фінанси», «Нотатки», «Історія змін» (`?tab=`); «Редагувати» — бокова панель |
| `/crm/clients`, `/crm/clients/new`, `/crm/clients/:customerId` | Старі адреси: переадресація на вкладку «Клієнти» або на картку з тим самим query                                                                                                                                                                                                                                                                                             |

Backend визначає область власника й права, `canEdit`/`canMerge` керують діями картки. User/anonymous отримують відмову API; помилка доступу не відображає дані. Менеджер створює записи від себе; браузер не задає довірений actor. Однакові назви/email не є глобально унікальними. Об'єднання явне, Admin-only з двома revision і підставою.

При 409 введення зберігається; refresh dirty-форми і вихід потребують явного відхилення. У pending іншої картки `currentData` не дозволяє показати старий кеш. RequestId зберігається для повтору того самого intent, змінюється для нового payload/revision. Кеш оновлює список і конкретні корені, не всі відкриті картки. Контакти/merge не відкриваються поверх незбереженої форми клієнта.

<<<<<<< HEAD
«Огляд» показує лічильники періоду всіх списків клієнта (клік відкриває вкладку), «Останні КП», «Реквізити» і «Контакти» (додавання й редагування контактів). Вкладки — повні списки по 20 рядків: «КП» (`CustomerQuotes`, `@admin/quotes/feature`, за `customerPublicId` і періодом створення; менеджер бачить лише свої), «Завдання в цех» (`CustomerProductionOrders`, `@admin/production/feature`, за датою завдання), «Завдання менеджерам» (`CustomerTasks`, `@admin/tasks/feature`, відкриті й виконані; рядок відкриває завдання на дошці через `?task=`), «Розрахунки вишивки» (`CustomerEmbroidery`, `@admin/embroidery/feature`), «Угоди» (`CustomerDeals`, `@admin/deals/feature`, угоди з KeepinCRM за весь час, без періоду; [картка](../deals.md)), «Дзвінки» (`CustomerCalls`, `@admin/telephony/feature`, дзвінки Binotel з телефонів контактів клієнта за весь час, «Слухати»; [опис](../telephony.md)), «Фінанси» (`CounterpartyFinance`, свій період). Кожна вкладка видна лише з правом на її сторінку в «Права доступу» (`CustomerCardAccess` зі слота застосунку `use-counterparty-card-access.ts`). «Нотатки» (`CustomerNotes`) і «Історія змін» (`CustomerHistory`) — власні вкладки картки ([CP-002 у BreviERP](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/counterparties/002-keepincrm-full-client-cards/README.md)), видні кожному, хто бачить картку, без періоду: нотатки з KeepinCRM (коментар, нотатки, додаткові поля) найновіші першими; історія — кожна зміна картки (дата й час за Києвом, хто — працівник або «KeepinCRM», що: поле, було → стало), по 20 на сторінці. Шапка і «Реквізити» показують «Створено» — дату створення клієнта в KeepinCRM для перенесених клієнтів. Повідомлення після «Оновити з KeepinCRM» каже, скільки змін, зроблених у Brevi, синхронізація залишила. «Нова КП» відкриває редактор із цим клієнтом (`customerPublicId` у prefill). «Редагувати» відкриває `CustomerEditDrawer`; «Об’єднати з дублем» — для Admin.
=======

«Огляд» показує лічильники періоду всіх списків клієнта (клік відкриває вкладку), «Останні КП», «Реквізити» і «Контакти» (додавання й редагування контактів). Вкладки — повні списки по 20 рядків: «КП» (`CustomerQuotes`, `@admin/quotes/feature`, за `customerPublicId` і періодом створення; менеджер бачить лише свої), «Завдання в цех» (`CustomerProductionOrders`, `@admin/production/feature`, за датою завдання), «Завдання менеджерам» (`CustomerTasks`, `@admin/tasks/feature`, відкриті й виконані; рядок відкриває завдання на дошці через `?task=`), «Розрахунки вишивки» (`CustomerEmbroidery`, `@admin/embroidery/feature`), «Угоди» (`CustomerDeals`, `@admin/deals/feature`, угоди клієнта за весь час, без періоду, і «Нова угода» з цим клієнтом за правом «Створювати» на `deals`; [картка](../deals.md)), «Дзвінки» (`CustomerCalls`, `@admin/telephony/feature`, дзвінки Binotel з телефонів контактів клієнта за весь час, «Слухати»; [опис](../telephony.md)), «Фінанси» (`CounterpartyFinance`, свій період). Кожна вкладка видна лише з правом на її сторінку в «Права доступу» (`CustomerCardAccess` зі слота застосунку `use-counterparty-card-access.ts`). «Нова КП» відкриває редактор із цим клієнтом (`customerPublicId` у prefill). «Редагувати» відкриває `CustomerEditDrawer`; «Об’єднати з дублем» — для Admin.

> > > > > > > origin/master

## Structure diagram

```mermaid
flowchart LR
  Routes[App route composition] --> Feature[counterparties feature: client pages and hooks]
  Feature --> UI[Presentational MUI fields and tables]
  Feature --> Model[Pure client/contact models]
  Feature --> DA[data-access runtime validation and cache]
  DA --> Shared[shared api-client and generated contracts]
  Shared --> Backend[Crm authenticated API]
```

## Code structure

```text
libs/admin/counterparties/            # спільні бібліотеки клієнтів і постачальників
  model/src/
    entities/{parties,contacts,timeline}/  domain types (clients, suppliers; contacts; history lines and notes), one primary type per file
    forms/                            editable drafts
    queries/                          page model
    mappers/                          draft factories, KeepinCRM sync text, history line text, Kyiv date format
    validators/                       pure validation
  data-access/src/
    api/customers/                    queries, customer/contact/merge/KeepinCRM sync endpoints, card history and notes
    api/base/                         shared tagged API and builder type
    api/slices/                       customers.api.ts and suppliers.api.ts: the exported RTK Query slices
    models/                           write intents and list query
    mappers/{customers,suppliers}/    request/response conversion (customers: body, detail, page, summary, KeepinCRM sync, timeline)
    validators/                       unknown response guards
    cache/                            exact invalidation scope
    errors/                           transport error conversion
  ui/src/
    tables/customers-reference-grid.tsx  «Клієнти» grid
    forms/{customers,contacts}/       customer, contact and channel fields
    components/customer-contacts.tsx  contact list
  feature/src/
    counterparties.routes.tsx         lazy public routes and the old /crm/clients addresses
    model/counterparty-paths.ts       customerCardPath, counterpartiesTabPath
    pages/customers/                  «Клієнти» tab, client card
    components/customer-card/         header, tabs, «Огляд», requisites, latest КП, panels
    components/customer-timeline/     «Нотатки», «Історія змін» and the «поле: було → стало» list
    pages/customers/customer-tab-content.tsx  the list tabs of the card
    hooks/customer-card/              tab by access, overview counts
    components/{customers,contacts,merge,changes}/
    hooks/{customers,contacts,merge,navigation}/  scenario orchestration, form state, dirty guard
    errors/                           user-facing error mapping
```

Public imports use `@admin/counterparties/{model,data-access,ui,feature}`. Generated DTOs stay in data-access; no HTTP in feature/UI, no React/transport in model. «КП», «Ціна вишивки» and «Мої завдання» read client names through `@admin/counterparties/data-access` (`useListCustomersQuery`).

## Tests

Model, data-access, UI and feature tests sit next to their files (`*.unit.test.ts`, `*.component.test.tsx`). Focused runs: `npx nx test admin-counterparties-model`, `npx nx test admin-counterparties-data-access`, `npx nx test admin-counterparties-ui`, `npx nx test admin-counterparties-feature -- customers`.
