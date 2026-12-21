# Money: «Бухгалтерія» and «Рахунки на закупку» (Director only)

Source: BreviERP feature cards `accounting/finance.md`, `purchasing/purchase-invoices.md`. Only the Director sees
these pages; any other token gets 403.

## «Бухгалтерія» concepts

- **Money is in kopecks** (integers): 1 250,50 грн = `125050`.
- **Accounts** («Рахунки і каси», `FinanceAccounts`): bank accounts, cards and cash desks with an opening balance, the
  confirmed balance on 01.10.2026 and counted balances. A used account is only archived.
- **Categories** (`FinanceCategories`): income and expense, two levels. A used category is switched off.
- **Operations** (`FinanceTransactions`): incomes and expenses with account, category, counterparty, date, sum,
  files (PDF / JPEG / PNG ≤ 10 MiB). **Transfers** (`FinanceTransfers`) between own accounts.
- **Counterparties** (`FinanceCounterparties`): finance-only counterparties, plus clients and suppliers by id and
  one-off names; unconfirmed ones show in «Потребують перевірки». A client's link may carry `legalEntityId`, one of its
  legal entities (`getCounterpartyCustomerNames`).
- Two books: the current one and «Домашня бухгалтерія» before 01.10.2026.
- Records are **cancelled («Анулювати»), never deleted**. Every change checks the opened version and goes to one
  change log (`getFinanceAudit`).
- **Bank statements** (`BankStatements`): a PrivatBank statement becomes a preview (duplicates found by bank id or old
  fingerprint, transfers by own IBAN, counterparties by ЄДРПОУ / IBAN / name of any legal entity of a client; when several clients fit, the line is
  `AmbiguousClient` and is not booked until the client is chosen); «Провести виписку» books it,
  «Відкотити виписку» cancels what it booked.

## Main operations

| Task                               | Operations                                                                                                                                         |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overview and balances              | `getFinanceOverview`, `getFinanceAccounts`                                                                                                         |
| Operations list                    | `getFinanceTransactions` (filters by period, account, category, counterparty)                                                                      |
| Add / change / cancel an operation | `createFinanceTransaction`, `updateFinanceTransaction`, `voidFinanceTransaction`, review `reviewFinanceTransaction`                                |
| Transfers                          | `getFinanceTransfers`, `createFinanceTransfer`, `voidFinanceTransfer`                                                                              |
| Categories / counterparties        | `getFinanceCategories`, `getFinanceCounterparties`, `getFinanceCounterpartyChoices`, `verifyFinanceCounterparty`, `mergeFinanceCounterparty`       |
| Reports                            | `getFinanceReport` (summary, expense structure, categories, accounts, counterparties, operations), `getFinanceReportCsv`                           |
| Statements                         | `getBankStatements`, `getBankStatement`, `updateBankStatementLine`, `bookBankStatement`, `rollbackBankStatement` (upload is a file: admin only)    |
| Files of an operation              | `getFinanceAttachments` (list); upload and open (`uploadFinanceAttachment`, `getFinanceAttachmentContent`) in the admin; `deleteFinanceAttachment` |
| Books cutover, Kyiv today          | `getAccountingSettings`                                                                                                                            |
| Backup                             | `getFinanceExport`                                                                                                                                 |

## «Рахунки на закупку» (`PurchaseInvoices`)

Register of purchase invoices from the Google Sheet «финансы» (each card = one Telegram message with Dropbox links,
the payment mark and problems). The accountant links a Brevi supplier and writes a note (`reviewPurchaseInvoice`);
facts (number, date, supplier, VAT, positions, totals) are read by AI (`recognizePurchaseFile`, costs money) or saved
as JSON (`savePurchaseDocument`); payments link to expenses of «Бухгалтерія» (`getPurchasePaymentCandidates`,
`linkPurchasePayment`). List `getPurchaseInvoices`, sync `syncPurchaseInvoices`.

## Rules for changes

- Every money write: show account, category, counterparty, date and the sum in hryvnias **and** kopecks; get «да» for
  that exact record. Never book a statement or roll it back without the Director's direct order.
- To correct a record, prefer `updateFinanceTransaction` or cancel and re-create; there is no delete.
