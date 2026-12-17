# Typical tasks: order of calls

Always `api describe` an operation before its first use; ids below are operationIds of the current contract and
may change, so confirm with `api list --search`.

## Raise the prices of one supplier's fabrics by N %

1. `api call getFabrics` (or `fabrics list --all`) → keep rows whose `providerName` is that supplier.
2. For each, new price = round(price × (1 + N/100), 2). Show the table old → new and the count; ask once.
3. After "yes": for each fabric `api call updateFabric -p id=<id> --body '<the full fabric with the new price>'`
   without `--yes`, check one dry run, then the same calls with `--yes` right after `call`.
4. Effect: Sewing products that use these fabrics get a new cost; mention that КП already saved keep their prices.

## Find a client and their КП

1. `api call getCounterpartyCustomers -p search=<name or phone>` → the client and its public id.
2. `api call getCrmQuotes -p customerPublicId=<id>` (also `status`, `from`, `to`) → show number, date, stage, total.
3. One КП in detail: `api call getCrmQuote -p id=<id>`; its history: `getCrmQuoteHistory`.

## Check stock for a production order

1. Production order by number: `api list --tag ProductionOrders` → list with search, then get by id.
2. Fabric needed: `FabricNorms` for its models, or the order's reservations in `StockReports`.
3. Balances: `FabricStock` balances for those fabric + colour pairs; report shortages.

## A lead's history and next step

1. `Leads` list with search → the lead; its calls via `Telephony` by phone, its tasks via `ManagerTasks`.
2. Summarize: source, owner, last contact, open tasks.

## Today's work of a manager

`MyDay` operations for the signed-in user; for another manager, `ManagerTasks` filtered by assignee (Director or
Admin only).
