# Clients, suppliers, leads, tasks, deals and calls

Source: BreviERP feature cards `counterparties/*`, `crm/leads.md`, `crm/manager-tasks.md`, `crm/site-requests.md`,
`deals/deals.md`, `telephony/binotel-calls.md`.

## Clients («Контрагенти › Клієнти», `Customers`, `CustomerContacts`)

- A client is a company with contacts (people with phones), notes and a change history. Clients come from KeepinCRM
  (daily sync and `syncCounterpartyCustomersFromKeepinCrm`); changes made in Brevi are kept.
- A Manager reads and writes **own** clients; Admin merges duplicates (`mergeCounterpartyCustomers`, keeps the
  survivor). No delete: deactivate instead.
- Every create or change takes a `requestId` (one GUID per intended change, reused on retry) and the root revision.
- The client card collects: КП (`getCrmQuotes?customerPublicId=`), tasks (`getCrmTasks?filter=All&customerPublicId=`),
  embroidery calculations, production orders, calls (`getCustomerCalls`), finance operations.
- Operations: `getCounterpartyCustomers` (`search`, `active`, paging), `getCounterpartyCustomer`,
  `createCounterpartyCustomer`, `reviseCounterpartyCustomer`, `getCounterpartyCustomerHistory`,
  `getCounterpartyCustomerNotes`, contacts `createCounterpartyCustomerContact`, `reviseCounterpartyCustomerContact`.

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
- «Мій день» (`getCrmMyDay`): the signed-in user's leads to call today and today's tasks; `createCrmMyDayTask` adds an
  own task. Sync and references: `syncCrmLeads`, `getCrmLeadStats` (Admin).

## Manager tasks («Завдання менеджерам», «Мої завдання», `ManagerTasks`)

- Director and Admin give tasks, edit, reassign, mark urgent, delete and see every manager's workload
  (`getCrmTaskOverview`, `getCrmTaskBoard`). With «Мої завдання» only, a person sees own tasks, changes status
  (`New`, `InProgress`, `Done` via `changeCrmTaskStatus`) and ticks steps (`markCrmTaskStep`).
- Every change checks the loaded version. `importManagerTasksFromKeepinCrm` brings KeepinCRM tasks (Admin).

## Deals («Угоди», `Deals`)

- KeepinCRM agreements and deals made in Brevi: client (required), stage from «Етапи угод», funnel, responsible
  employee, total, retro bonus, salary base (total without retro bonus), result, lines.
- `getDeals` (`search`, `stage`, `customerId`), `getDeal`, `createDeal` (`requestId`, sums from lines), `editDeal`
  (`version`), `deleteDeal` (`version`; check `getDealLinks` first and warn), `getDealOptions`.

## Site requests («Заявки з сайту», `SiteRequests`) and calls (`Telephony`)

- The site form saves a request and the bot posts it to Telegram; managers take and close it (done or spam) with
  `changeCrmSiteRequest`; list `getCrmSiteRequests`.
- Binotel calls of a client's phones: `getCustomerCalls`, recording link `getCallRecording`.
