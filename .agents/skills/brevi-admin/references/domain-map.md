# Brevi domain map for the CLI

Each section: what it is in the admin, its API tags (`brevi api list --tag <Tag>`), and how it links to others.
Source: BreviERP feature map and glossary; the code wins where they differ. Details, rules and operations of each
section are in [sections/](sections/).

## Products and pricing (the core)

- **Product** («Товари», tags `Products`, `ProductOverview`, `ProductPhotos`, `ProductPassport`): one of two kinds.
  - **Sewing product**: made in-house. Has sale **Articles** (`SewingArticles`, SKUs), a **composition**
    (`SewingComposition`: fabrics with meters per item, accessories with quantity, sewing operations). One fabric
    is the main fabric.
  - **PPE**: bought from a supplier and resold; priced from versioned **supplier offers** (`PpeSupplierOffer`,
    `PpeSupplierPrices`, price import) and markup rules (`PpePricingRules`, `PpeMarkupRules`).
- **Sewing price** (`SewingPricing`, `SewingPricingSettings`): calculated from fabric prices × meters + accessories
  - operations (labor intensity) + pricing parameters (`PricingParameters`, `OtherCostPricing`). Product reads carry
    no price; prices come only from the pricing operations.
- **Categories and sections**: `ProductCategories`, `ProductSections` («Типи і розділи»).

## Reference materials («Матеріали»)

- `Fabrics`, `FabricColors`, `GarmentAccessories` («Фурнітура»), `GarmentParts`, `GarmentPartOperations`
  («Операції»). A fabric or accessory names its **supplier**. Changing a fabric price changes the cost of every
  Sewing product that uses it (a new pricing revision is recorded).

## Counterparties

- **Clients** (`Customers`, `CustomerContacts`, `CustomerFiles`): companies with contacts, notes, files and change
  history, synced from KeepinCRM.
- **Shipments** («Відправки», `Shipping`): a client's Nova Poshta delivery addresses and waybills (ТТН) with status.
- **Suppliers** (`Suppliers`): delete is refused while a fabric or accessory names the supplier.

## Sales (CRM)

- **КП** — commercial proposal (`Quotes`, `QuoteLookups`, `QuoteSettings`, `QuoteIntroductions`,
  `QuoteIntroTemplates`): for a client, lists products with quantities and prices; stages 1–6, PDF, e-mail.
- **Leads** (`Leads`, `LeadStats`), **«Мій день»** (`MyDay`), **manager tasks** (`ManagerTasks`), **site
  requests** (`SiteRequests`), **embroidery price** (`Embroidery`), mailboxes (`Mailboxes`).
- **Deals** («Угоди», `Deals`): agreements with client, stage, total, prepayment date and lines.
- **Managers' salary** («Зарплата менеджерів», `ManagerPayroll`, Director only): percent of prepaid deals and a fixed part.
- **Calls** (`Telephony`): Binotel calls matched to clients by phone.
- **Letters** (`Correspondence`): work Gmail letters matched to clients and leads by e-mail.

## Production («Швейний цех»)

- **Production order** (`ProductionOrders`, `ProductionOrderTracking`, `ProductionFiles`, `ProductionPassports`):
  made from a saved КП; stages, shipments, close or cancel.
- **Fabric norms** (`FabricNorms`) per sewing model → reserve fabric in stock for an order.
- **Work log** (`ProductionWork`), **forecast** (`ProductionForecast`), **timesheet** (`Timesheet`), **payroll**
  (`Payroll`), **workers** (`WorkshopStaff`), reports and dashboard (`WorkshopReports`, `WorkshopDashboard`),
  settings (`WorkshopSettings`), old archive (`WorkshopArchive`).

## Warehouse

- **Fabric stock** (`FabricStock`): fabric + colour pairs, balances, receipts, issues, movements (each change takes
  an `operationId`). **Issues to order items** (`OrderItemFabric`) link stock to production orders. Reports
  (`StockReports`): plan vs fact, reservations, what to order, stock value.

## Money (Director only)

- «Бухгалтерія»: `FinanceAccounts`, `FinanceTransactions`, `FinanceTransfers`, `FinanceCategories`,
  `FinanceCounterparties`, `BankStatements`, `FinanceReports`, `FinanceOverview`, `FinanceAudit`.
- **Purchase invoices** (`PurchaseInvoices`).

## Site content («Контент»)

- `ContentProducts` (site page of each product), `SiteCategories`, `ContentArticles`, `ContentRedirects`,
  `SitePages`, `SiteSeoSettings`, `SiteCompany`, `SiteWorks`, `SiteCertificates`, `SeoOverview`.
- **Media library** (`MediaFolders`, `MediaFiles`): photos and PDFs on the CDN; products keep the photo id.
- `Public…` tags are the anonymous site API: read-only, not for admin work.

## Administration

- `AdminUsers` («Користувачі»), `AccessRights` («Права доступу»), `ActivityLog` («Журнал дій»),
  `ScheduledTasks` («Фонові задачі»), `AiSettings`, reminders (`ReminderTasks`, `ReminderChats`,
  `NonWorkingDays`), own profile (`Profile`).

## How the main records link

```
Supplier ─┬─ Fabric ──────┐
          └─ Accessory ───┤
                          ├─ Sewing product composition ─→ Sewing price
Operation ────────────────┘                                     │
PPE product ← supplier offers + markup rules ─→ PPE price       │
                                                                ▼
Client ─→ КП (products × quantities × prices) ─→ Production order ─→ stages, shipments
   │                                                   │
   ├─ Leads, Deals, Calls, Notes, Files                └─ Fabric norms → stock reservation → issues (Warehouse)
   └─ Shipments (Nova Poshta addresses, ТТН)           └─ Work log → payroll
```
