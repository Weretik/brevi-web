# Клієнти та контакти

**Стан:** клієнти з KeepinCRM, Admin React. Екрани КП, PDF, листів, архіву та індивідуального пошиття від Codex видалено 2026-11-04; нові КП описані в [«КП»](../quotes.md). Історія рішень: [CRM-001](../../../specs/admin/clients/001-clients-quotes-custom-sewing/README.md).

## Поведінка і маршрути

| Маршрут                                                        | Призначення                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/crm/counterparties`                                          | Вкладка «Клієнти» (за замовчуванням) сторінки «Менеджер сервісу → Контрагенти» ([картка](README.md)): клієнти з KeepinCRM, серверний пошук, фільтр активності, URL-пагінація; новий клієнт додається кнопкою «Додати клієнта» у боковій панелі (`CustomerCreateDrawer`), з перевіркою схожих, без автозлиття                                                                                                     |
| `/crm/counterparties/clients/:customerId`                      | Картка клієнта «Огляд і вкладки» ([020](../../../specs/admin/references/020-counterparty-cards/README.md)): шапка «Контрагенти · Клієнти», один період на всі вкладки (`?period=&from=&to=`), «Огляд», «КП», «Завдання в цех», «Завдання менеджерам», «Розрахунки вишивки», «Угоди», «Дзвінки», «Листування», «Відправки», «Фінанси», «Файли», «Нотатки», «Історія змін» (`?tab=`); «Редагувати» — бокова панель |
| `/crm/clients`, `/crm/clients/new`, `/crm/clients/:customerId` | Старі адреси: переадресація на вкладку «Клієнти» або на картку з тим самим query                                                                                                                                                                                                                                                                                                                                 |

Backend визначає область власника й права, `canEdit`/`canMerge` керують діями картки. Дії картки також ідуть за «Права доступу» (перевірка прав 20.12.2026): «Редагувати», «Додати контакт», «Додати нотатку», редагування нотаток і «Файли» потребують «Редагування» сторінки `counterparties`; «Видалити нотатку» — «Видалення»; «Нова КП» і «Нове КП» — «Створення» сторінки `quotes`; «Новий розрахунок» — «Створення» сторінки `embroidery`; на списку клієнтів «Оновити з KeepinCRM» потребує «Редагування», «Додати клієнта» — «Створення» (`usePageRights`). User/anonymous отримують відмову API; помилка доступу не відображає дані. Менеджер створює записи від себе; браузер не задає довірений actor. Однакові назви/email не є глобально унікальними. Об'єднання явне, Admin-only з двома revision і підставою.

При 409 введення зберігається; refresh dirty-форми і вихід потребують явного відхилення. У pending іншої картки `currentData` не дозволяє показати старий кеш. RequestId зберігається для повтору того самого intent, змінюється для нового payload/revision. Кеш оновлює список і конкретні корені, не всі відкриті картки. Контакти/merge не відкриваються поверх незбереженої форми клієнта.

«Огляд» показує лічильники періоду всіх списків клієнта (клік відкриває вкладку), вгорі ліворуч «Контакти» (правка 19.12 п.2: спершу основний контакт, під кожним ім’ям його телефони й пошти посиланнями, «Додати контакт» і «Редагувати»), праворуч «Взаєморозрахунки» (п.22, з правами на «Угоди» і «Бухгалтерія»; рахує BreviERP, `getCustomerSettlement`, [REC-001](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/accounting/002-customer-receivables-start/README.md): «Початковий борг» (якщо внесено), «Сума угод» у гривнях без провалених, «Фактично оплачено» — надходження мінус повернення в обох обліках, «Залишок» і висновок словами «Клієнт нам винен …» / «Ми винні клієнту … (переплата)» / «Заборгованості немає»; угоди й оплати до «Дати початку обліку боргів» не рахуються, під блоком рядок «Угоди до … у розрахунок не входять: N на …», без дати — попередження «Дату початку обліку боргів не задано». Директор (дія «Редагувати» на сторінці `receivables-settings` «Борги клієнтів», `editReceivables` у `CustomerCardAccess`; за замовчуванням нікому, крім директора) бачить кнопки «Дата початку обліку» (`ReceivablesStartDateDrawer`, одна дата для всіх клієнтів, `setReceivablesStartDate`) і, коли дату задано, «Початковий борг» (`CustomerOpeningBalanceDrawer`: сума на дату початку, мінус — переплата, порожньо — прибрати; коментар; `setCustomerOpeningBalance` з версією)), «Останні КП», «Юридичні особи та назви» і «Реквізити». Вкладки — повні списки по 20 рядків: «КП» (`CustomerQuotes`, `@admin/quotes/feature`, за `customerPublicId` і періодом створення; менеджер бачить лише свої), «Завдання в цех» (`CustomerProductionOrders`, `@admin/production/feature`, за датою завдання), «Завдання менеджерам» (`CustomerTasks`, `@admin/tasks/feature`, відкриті й виконані, також об’єднаних карток; з дією «Редагувати» на «Мій день» (`addTasks`) — «Додати завдання» собі з цим клієнтом (що зробити, дата й час, коментар) і «Редагувати» власного завдання в діалозі `CustomerOwnTaskDialog`, чуже завдання відкривається для читання з посиланням на дошку; правка 19.12 п.54), «Розрахунки вишивки» (`CustomerEmbroidery`, `@admin/embroidery/feature`), «Угоди» (`CustomerDeals`, `@admin/deals/feature`, угоди клієнта за весь час, без періоду, і «Нова угода» з цим клієнтом за правом «Створювати» на `deals`; [картка](../deals.md)), «Дзвінки» (`CustomerCalls`, `@admin/telephony/feature`, дзвінки Binotel з телефонів контактів клієнта за весь час, «Слухати»; [опис](../telephony.md)), «Листування» (`CardLetters`, `@admin/correspondence/feature`, листи робочої пошти менеджерів з усіма e-mail картки за весь час, лист із текстом і файлами; [опис](../correspondence.md)), «Відправки» (`CustomerShipments`, `@admin/shipping/feature`, адреси доставки й ТТН Нової пошти зі статусами за весь час; [опис](../shipping.md)), «Фінанси» (`CustomerFinanceTab`: з правом на «Угоди» вгорі той самий `CustomerDealBalance`; нижче `CounterpartyFinance` зі своїм періодом; правка 19.12). «Завдання в цех» і «Угоди» показують і записи клієнтів, об’єднаних у цю картку, і старі записи без прив’язки, знайдені BreviERP за номером КП або назвою клієнта. Вкладки з записами мають «Додати» з цим клієнтом (правка 19.12 п.55): «Нове КП», «Нове завдання в цех» (сторінка створення з пошуком КП цього клієнта, `?client=`; право `createProductionOrders`), «Новий розрахунок» (калькулятор вишивки, збереження з цим клієнтом через стан навігації), «Нова угода», адреси й ТТН, файли, нотатки, завдання; рядок відкриває штатну форму запису. «Дзвінки», «Листування» й «Історія змін» — лише перегляд. Кожна вкладка видна лише з правом на її сторінку в «Права доступу» (`CustomerCardAccess` зі слота застосунку `use-counterparty-card-access.ts`). «Нотатки» (`CustomerNotes`) і «Історія змін» (`CustomerHistory`) — власні вкладки картки ([CP-002 у BreviERP](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/counterparties/002-keepincrm-full-client-cards/README.md)), видні кожному, хто бачить картку, без періоду: «Додати нотатку» (`CustomerNoteForm`, `addCounterpartyCustomerNote`, один requestId на спробу; дата й автор ставляться BreviERP; правка 19.12), далі нотатки Brevi і з KeepinCRM (коментар, нотатки, додаткові поля) найновіші першими; у кожної «Редагувати» на місці (дата й автор лишаються, підпис «змінено … ким») і «Видалити» з підтвердженням лише з дією «Видаляти» на «Контрагенти» (`deleteNotes`, «Видаляти нотатки клієнтів»; за замовчуванням тільки адміністратор); правка 19.12 п.3; історія — кожна зміна картки (дата й час за Києвом, хто — працівник або «KeepinCRM», що: поле, було → стало), по 20 на сторінці. «Файли» (`CustomerFiles`, [CP-003 у BreviERP](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/counterparties/003-customer-files/README.md)) — власна вкладка картки без періоду: файли будь-яких форматів до 100 МБ, найновіші першими, з розміром, датою й часом і тим, хто завантажив; назва відкриває файл у новій вкладці (PDF і картинки показуються, решта завантажується), «Завантажити» зберігає під власною назвою (адреса `…/files/{fileId}/content` з cookie сесії; файл понад 20 МБ API переадресовує на CDN). «Додати файли» (кілька файлів, по одному запиту, кнопка заблокована на час завантаження; порожній чи завеликий файл відхиляється з причиною) і «Видалити» з підтвердженням — лише з дією «Редагувати» на сторінці «Контрагенти» (`editFiles` у `CustomerCardAccess`); файли клієнта бачить і змінює кожен менеджер, не лише власник. Шапка і «Реквізити» показують «Створено» — дату створення клієнта в KeepinCRM для перенесених клієнтів. «Реквізити» також показують «Вид діяльності» і «Кількість працівників» (таблиця п.61, 62, [CP-002 R-09 у BreviERP](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/counterparties/002-keepincrm-full-client-cards/README.md)): обидва поля є в «Редагувати клієнта» (`CustomerFields`; кількість — число або діапазон як написано, «40–100», перевірка `employeeCountError`), у списку клієнтів є стовпець «Вид діяльності», а пошук списку знаходить клієнта і за ним; синхронізація з KeepinCRM заповнює їх з додаткових полів клієнта, доки їх не змінили в Brevi. «Відповідальний менеджер» (таблиця п.29, CP-002 R-10) — перший рядок «Реквізитів» і стовпець «Відповідальний» у списку; у «Редагувати клієнта» і «Новий клієнт» він обирається зі списку активних менеджерів і адміністраторів (`CustomerResponsibleField`, `getCounterpartyCustomerResponsibles`), не вводиться текстом; ім’я з KeepinCRM, якому не знайшовся співробітник, лишається з підказкою «Оберіть співробітника, щоб прив’язати». Синхронізація з KeepinCRM бере `main_responsible`, доки менеджера не змінили в Brevi. Хто бачить картку, він не змінює. Повідомлення після «Оновити з KeepinCRM» каже, скільки змін, зроблених у Brevi, синхронізація залишила. «Нова КП» відкриває редактор із цим клієнтом (`customerPublicId` у prefill). «Редагувати» відкриває `CustomerEditDrawer`; «Об’єднати з дублем» — для Admin.

### Історія ліда

Блок «Історія ліда» на «Огляді» (`CustomerLeads` з `@admin/leads/feature`, право «Перегляд» сторінки `leads`): коментар і дзвінки лідів, з яких прийшов клієнт, з посиланням на картку ліда; без таких лідів блоку немає. Завдання цих лідів видно у вкладці «Завдання менеджерам», а в «Історії змін» є рядок «Прийнято ліда». Як лід стає клієнтом: [ліди](../leads.md).

### Юридичні особи та назви

Блок «Юридичні особи та назви» на «Огляді» (`CustomerNames`, [CP-004 у BreviERP](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/counterparties/004-customer-legal-entities/README.md), правка п.59) — усі юрособи клієнта: назва, ЄДРПОУ/ІПН, IBAN, адреса, «Основна», і нижче «Інші назви для пошуку». Пошук клієнтів за будь-якою назвою або кодом відкриває цю картку. «Додати юрособу», «Додати назву», «Редагувати» (бокова панель) і «Видалити» (з підтвердженням) потребують «Редагування» сторінки `counterparties`; до 30 записів кожного виду. Обов’язкова лише назва; код — 8, 10 або 12 цифр, IBAN — UA і 27 цифр. Код належить одному клієнту: відмова 409 називає картку, де він уже є (також під час «Додати клієнта»). Зміни надсилають `revision` картки й один requestId на спробу. Юридична назва і код картки — це основна юрособа: під час створення клієнта вони є у формі, у «Редагувати» їх немає, лише в цьому блоці.

«Юрособа» (`LegalEntitySelect`, `@admin/counterparties/ui`) обирається в угоді, відправці, операції бухгалтерії та рядку виписки: єдина юрособа клієнта підставляється сама, з кількох обирає людина, без юросіб поля немає. Збережена юрособа лишається в записі, навіть якщо її прибрали з картки. Вкладки «Угоди», «Відправки» і «Фінанси» показують записи всіх юросіб разом, у кожному — своя юрособа.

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
    entities/{parties,contacts,names,timeline,files}/  domain types (clients, suppliers; contacts; legal entities and other names; history lines and notes; card files), one primary type per file
    forms/                            editable drafts
    queries/                          page model
    mappers/customers/                draft factories, KeepinCRM sync text, history line text, Kyiv date format, file size
    mappers/names/                    legal entity draft, the choice of an entity for a deal, shipment or payment
    mappers/suppliers/                supplier KeepinCRM sync text, supplier link
    validators/                       pure validation
  data-access/src/
    api/customers/                    queries, customer/contact/merge/KeepinCRM sync endpoints, card history and notes
    api/customer-files/               «Файли»: list, upload, delete, response mapper and error text, the open/download address
    api/customer-names/               «Юридичні особи та назви»: read, save and delete an entity or another name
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
    forms/names/                      fields of a legal entity, «Юрособа» select for the other modules
    components/customer-contacts.tsx  contact list
    components/customer-names-list.tsx  list of legal entities or other names
  feature/src/
    counterparties.routes.tsx         lazy public routes and the old /crm/clients addresses
    model/counterparty-paths.ts       customerCardPath, counterpartiesTabPath
    pages/customers/                  «Клієнти» tab, client card
    components/customer-card/         header, tabs, «Огляд», requisites, latest КП, panels
    components/customer-timeline/     «Нотатки» with «Додати нотатку», «Історія змін» and the «поле: було → стало» list
    components/customer-names/        «Юридичні особи та назви»: block, entity and name panels, delete confirmation
    hooks/customer-names/             entity and name editors, deletion
    components/customer-files/        «Файли»: section with «Додати файли», file list, delete confirmation
    components/customer-finance/      «Фінанси»: deals against payments (CustomerDealBalance), then CounterpartyFinance
    pages/customers/customer-tab-content.tsx  the list tabs of the card
    hooks/customer-card/              tab by access, overview counts, deals against payments, «Додати нотатку», «Файли» upload and delete
    components/{customers,contacts,merge,changes}/
    hooks/{customers,contacts,merge,navigation}/  scenario orchestration, form state, dirty guard
    errors/                           user-facing error mapping
```

Public imports use `@admin/counterparties/{model,data-access,ui,feature}`. Generated DTOs stay in data-access; no HTTP in feature/UI, no React/transport in model. «КП», «Ціна вишивки» and «Мої завдання» read client names through `@admin/counterparties/data-access` (`useListCustomersQuery`).

## Tests

Model, data-access, UI and feature tests sit next to their files (`*.unit.test.ts`, `*.component.test.tsx`). «Юридичні особи та назви»: `customer-names.component.test.tsx`, `customer-names-validation.unit.test.ts`, `legal-entity-choice.unit.test.ts`, `customer-names.mapper.unit.test.ts`. Focused runs: `npx nx test admin-counterparties-model`, `npx nx test admin-counterparties-data-access`, `npx nx test admin-counterparties-ui`, `npx nx test admin-counterparties-feature -- customers`.
