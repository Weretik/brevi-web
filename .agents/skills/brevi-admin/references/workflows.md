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

## A client's whole card (КП, deals, money, shipments)

1. `getCounterpartyCustomers -p search=<name>` → the client's id and public id.
2. In parallel: `getCrmQuotes -p customerPublicId=<public id>`, `getDeals -p customerId=<id>` (its `totals` are the
   «Фінанси» count and sum), `getCounterpartyCustomerNotes`, `getCounterpartyCustomerFiles`, `getCustomerShipments`,
   `getCustomerCalls`, `getCrmTasks -p filter=All -p customerPublicId=<public id>`.
3. Summarize by business names: open КП, deals and their sum, last notes, files, shipments in transit, last calls.

## Add a Nova Poshta waybill to a client

1. `getCustomerAddresses -p customerId=<id>` → pick the address (or `createDeliveryAddress` first, after a dry run
   and «так»).
2. `createShipment -p customerId=<id> --body '{"waybillNumber":"<14 digits>","sentOn":"<yyyy-mm-dd>","seats":1,
"comment":null,"addressId":"<address id>","requestId":"<new GUID>"}'`: dry run, show, «так», then `--yes`.
3. Optional: `refreshShipmentStatus -p id=<shipment id>` (503 means the Nova Poshta key is not set yet).

## Add or fix a note on a client card

`addCounterpartyCustomerNote -p customerId=<id> --body '{"requestId":"<new GUID>","text":"…"}'`, or
`editCounterpartyCustomerNote -p customerId=<id> -p noteId=<id>` with a new `requestId`; dry run and «так» first.
