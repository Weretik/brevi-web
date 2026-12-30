# Clients, suppliers, leads, tasks, deals and calls

Source: BreviERP feature cards `counterparties/*`, `crm/leads.md`, `crm/manager-tasks.md`, `crm/site-requests.md`,
`deals/deals.md`, `telephony/binotel-calls.md`, `correspondence/letters.md`,
`shipping/shipments.md`.

## Clients («Контрагенти › Клієнти», `Customers`, `CustomerContacts`, `CustomerFiles`)

- A client is a company with contacts (people with phones), notes, files and a change history («Історія змін», its
  oldest line is always «Створено картку»). Clients come from KeepinCRM
  (daily sync and `syncCounterpartyCustomersFromKeepinCrm`); changes made in Brevi are kept.
- A Manager reads and writes **own** clients; Admin merges duplicates (`mergeCounterpartyCustomers`, keeps the
  survivor). No delete: deactivate instead.
- Every create or change takes a `requestId` (one GUID per intended change, reused on retry) and the root revision.
- The client card collects: КП (`getCrmQuotes?customerPublicId=`), tasks (`getCrmTasks?filter=All&customerPublicId=`),
  embroidery calculations, production orders, deals (`getDeals?customerId=`), calls (`getCustomerCalls`), shipments
  (`getCustomerShipments`), files, finance operations. Orders, deals and tasks of clients **merged** into the card
  show there too, and so do old workshop orders matched by КП number or exact client name and KeepinCRM deals
  without a client but with the card's name.
- **«Вид діяльності» and «Кількість працівників»** (`activityType`, `employeeCount` on the client): set through
  `input.profile {activityType, employeeCount}` of `createCounterpartyCustomer` / `reviseCounterpartyCustomer`
  (`profile` null or left out keeps both; empty strings clear them). The count is a number or a range kept as
  written («40–100»), never one number. `search` of `getCounterpartyCustomers` also finds the activity. The
  KeepinCRM sync fills both from the client's custom fields until somebody changes them in Brevi.
- **«Відповідальний менеджер»** (`responsibleUserId`, `responsibleName` on the client): pick the id from
  `getCounterpartyCustomerResponsibles` (active managers and admins) and send `input.responsible {userId}` of
  `createCounterpartyCustomer` / `reviseCounterpartyCustomer` (`responsible` left out keeps it; `userId` null clears a
  chosen employee). A KeepinCRM name that matched no employee has `responsibleUserId` null. It does not change who may
  open the card. The KeepinCRM sync fills it from `main_responsible` until somebody changes it in Brevi.
- **«Фінанси»** block of the card: count and sum of deals by currency come from `totals` of `getDeals?customerId=`.
- Operations: `getCounterpartyCustomers` (`search`, `active`, paging), `getCounterpartyCustomer`,
  `createCounterpartyCustomer`, `reviseCounterpartyCustomer`, `getCounterpartyCustomerHistory`, contacts
  `createCounterpartyCustomerContact`, `reviseCounterpartyCustomerContact`.
- **Legal entities and names** («Юридичні особи та назви»): one client may work through several ТОВ or ФОП and be
  known by other names. `getCounterpartyCustomerNames` lists both; `search` of `getCounterpartyCustomers` finds the
  card by any name or code. `createCounterpartyLegalEntity` / `updateCounterpartyLegalEntity` (`input`: name, taxCode
  of 8, 10 or 12 digits, iban, address, isPrimary), `deleteCounterpartyLegalEntity`; the same three for
  `…CounterpartyCustomerAlias`. Each takes a `requestId` and `expectedRevision` of the card. One code belongs to one
  client: a 409 names the card that has it. This is not a merge of duplicates.
- Deals, shipments and finance operations carry `legalEntityId` of the client. When a client has several, ask which
  one; never guess. An edit without `legalEntityId` clears it, so send the saved one back.
- **Notes** («Нотатки»): `getCounterpartyCustomerNotes`, `addCounterpartyCustomerNote` (date and author are set by
  the API), `editCounterpartyCustomerNote` (keeps the first date and author, records who edited and when),
  `deleteCounterpartyCustomerNote` (needs the Delete action of «Контрагенти»: by default only Admin; the text stays in
  «Історія змін»). Each takes a `requestId`. The KeepinCRM sync never brings back an edited or deleted note.
- **Files** («Файли», `CustomerFiles`): every manager sees and changes the files of every client.
  `getCounterpartyCustomerFiles` lists them (name, size, who and when). Upload (`uploadCounterpartyCustomerFile`,
  multipart) and open (`getCounterpartyCustomerFileContent`, the bytes or a CDN redirect) are done in the admin, not
  the CLI. `deleteCounterpartyCustomerFile` hides the file and removes it from the CDN: only on a direct request.

## Shipments («Відправки» in the client card, `Shipping`)

- Nova Poshta only. A client has **delivery addresses** (`kind` `Branch` / `Postomat` / `Courier`, city, branch or
  street `point`, recipient name and phone, label, comment; at most 20; one is the default) and **shipments**
  (waybill/ТТН of 14 digits, unique in the CRM, send date, seats, comment, a copy of the address, Nova Poshta status).
- Reads: `getCustomerAddresses` (default first), `getCustomerShipments` (`filter` `all` / `active` / `received`,
  paging; `connected` false means the Nova Poshta key is not set and statuses are not refreshed).
- Changes: `createDeliveryAddress`, `updateDeliveryAddress`, `setDefaultDeliveryAddress`, `deleteDeliveryAddress`;
  `createShipment` (address must be one of this client's), `updateShipment` (a received one cannot change),
  both take the client's `legalEntityId`; `deleteShipment` (removes it from the card only, nothing changes at Nova Poshta). Creates take a `requestId`.
- `refreshShipmentStatus` asks Nova Poshta now (503 without the key); the background task «Статуси Нової пошти»
  does it hourly when switched on. Rights: page `shipments` (Admin, Manager).
- Not linked to production orders or deals yet; changing an address never changes shipments already made.

## Suppliers («Постачальники», `Suppliers`)

- From KeepinCRM (daily, «Оновити з KeepinCRM»); a linked supplier's card is read-only, but «Використовувати в
  проєкті» and notes are edited in Brevi (`updateCounterpartySupplierBreviFields`). Manual suppliers can be added.
- A supplier named by a fabric or accessory cannot be deleted (409): switch it off.
- Supplier card: products (`getAdminProducts?supplierId=`), stock receipts
  (`getFabricMovements?supplierId=`), finance operations.

## Leads («Ліди», «Мій день», `Leads`, `MyDay`, `LeadStats`)

- One lead whatever the source: the AI sheet «Лиды Brevi», KeepinCRM leads, or «Додати лід» (`createCrmLead`).
- A Manager takes a free lead (`takeCrmLead`) and gives back own (`releaseCrmLead`); Admin and the Director assign any
  lead (`assignCrmLeadOwner`).
- A recorded call (`recordCrmLeadCall`) keeps the result, outcome and comment; a next contact creates a «Подзвонити»
  task and closes the previous one.
- A lead becomes a client once (`convertCrmLead`, `requestId` and the lead `version`): first read
  `getCrmLeadClientMatches` (`taxCode` optional) and let the person choose a card (`customerPublicId`) or a new one;
  `confirmNew` only when they say it is another company, `responsibleUserId` when `needsResponsible`. Leads of a
  client: `getCrmLeadsByCustomer`.
- «Мій день» (`getCrmMyDay`): the signed-in user's leads to call today and today's tasks; with `date` (`yyyy-mm-dd`,
  Kyiv) all own tasks due that day, done ones too, and `overdueTasks` apart. `createCrmMyDayTask` adds an own task,
  optionally for a client (`customerPublicId`) or a lead (`leadId`); `editCrmMyDayTask` changes title,
  description, due time and client of a task the signed-in user both gave and holds (403 otherwise, 409 for a stale
  `version`). Sync and references: `syncCrmLeads`, `getCrmLeadStats` (Admin).

## Manager tasks («Завдання менеджерам», «Мої завдання», `ManagerTasks`)

- Director and Admin give tasks, edit, reassign, mark urgent, delete and see every manager's workload
  (`getCrmTaskOverview`, `getCrmTaskBoard`). With «Мої завдання» only, a person sees own tasks, changes status
  (`New`, `InProgress`, `Done` via `changeCrmTaskStatus`) and ticks steps (`markCrmTaskStep`).
- A task may be about a client (`customerPublicId`) and a lead (`leadId`); an edit without `leadId` keeps the lead,
  `clearLead: true` removes it. `getCrmTasks` filters by `customerPublicId` or `leadId`. To move a task, edit it with a
  new `dueAt`.
- Every change checks the loaded version. `importManagerTasksFromKeepinCrm` brings KeepinCRM tasks (Admin).

## Deals («Угоди», `Deals`)

- KeepinCRM agreements and deals made in Brevi: client (required), stage from «Етапи угод», funnel, responsible
  employee, total, retro bonus, salary base (total without retro bonus), result, lines.
- KeepinCRM deals get their responsible by matching the employee's name (word order and apostrophes ignored; a
  name two employees share links nobody). Lines can come from the catalogue or a КП («з КП») or be one-off goods;
  the total is Σ quantity × price.
- `getDeals` (`search`, `stage`, `customerId`, `responsibleUserId` from `getDealOptions`, `openedFrom`/`openedTo` as `YYYY-MM-DD` Kyiv days, both included; the answer's `totals` = count and sum by currency of the whole
  filter), `getDeal`, `createDeal` (`requestId`, sums from lines), `editDeal`
  (`version`), `deleteDeal` (`version`; check `getDealLinks` first and warn), `getDealOptions`.

- `prepaidOn` («Дата передоплати») makes a deal a sale; the month of the sale is the opening date. When it is set for
  the first time without `openedAt`, the opening date becomes the same day. Month sales by manager: `getMonthSales`
  (`month=YYYY-MM`), net sums without the retro bonus.

## Managers' salary («Зарплата менеджерів», `ManagerPayroll`, Director only)

- `getManagerPayrollMonth` (`YYYY-MM`): per manager the sales, base, percent (4 % by default), fixed part by days
  worked (2 000 грн by default), accrued, payout and deals; `leftOut` lists the deals not counted with the reason.
- `setManagerPayrollDays`, `setManagerPayrollRates` (from a month on) change the calculation of unpaid salaries only.
- `createManagerPayout` is money: it freezes the salary and writes an expense to «Бухгалтерія». Show the manager,
  month, sum, account and category (`getManagerPayoutOptions`) and get an explicit «да»; `expectedAmount` is the
  accrued sum just read, `requestId` is new per payout. `cancelManagerPayout` voids the expense; ask first too.
- The workshop payroll (`Payroll`) is another thing: see production.

## Site requests («Заявки з сайту», `SiteRequests`) and calls (`Telephony`)

- The site form saves a request and the bot posts it to Telegram; managers take and close it (done or spam) with
  `changeCrmSiteRequest`; list `getCrmSiteRequests`.
- Binotel calls of any phone of any contact of the client (a field with several numbers is split):
  `getCustomerCalls`, recording link `getCallRecording`. Calls load by themselves every hour (background task
  «Дзвінки Binotel», on by default).
- Settings page «Телефонія Binotel» (Admin): `getTelephonyStatus` (connected, how far loaded), internal numbers
  `getInternalLines`, `getTelephonyStaff`, `createInternalLine`, `updateInternalLine`, `deleteInternalLine`.
  Tying numbers to managers is optional: without it the manager's name comes from Binotel.

## Letters («Листування» and «Нерозібрані листи», `Correspondence`)

- Letters of the managers' work Gmail with every e-mail of a card: `getCustomerLetters` (`customerId` = the client's
  public id), `getLeadLetters`; the text of one `getLetter` (pass the same `customerId` or `leadId`). They load by
  themselves every 15 minutes, two years back.
- `getUnsortedLetters` (`hidden`, `search`): letters of the signed-in person's own mailbox that no card or several
  cards fit; nobody else's can be read. `attachLetter` puts one letter into a client or lead card, `hideLetters` and
  `returnLetters` take lists of ids. Never guess the card: ask the person when several fit.
- The mailbox is connected only in the browser («Нерозібрані листи» → «Підключити пошту»); `getMyMailbox` tells its
  state.
