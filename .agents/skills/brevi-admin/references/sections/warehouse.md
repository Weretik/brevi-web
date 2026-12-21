# Fabric stock («Склад тканин», Warehouse)

Source: BreviERP feature card `warehouse/fabric-stock.md`.

## Concepts

- Stock is kept in **metres per pair**: a fabric of «Тканини» (by `FAB-` code) in a normalised colour. Balances change
  **only through movements**: opening (once per pair), receipt (with the supplier offer and document), issue without
  an order (may go below zero), issue to an order item, «Уточнити» (correct to a counted total, with a reason) and
  reversal.
- Every movement keeps before / change / after, the operation date and the person. Openings, receipts, corrections and
  one-off issues can be edited, voided («Скасувати», kept with no effect) and restored; each change is a revision.
- **Every write sends an `operationId`** (one GUID per intended movement, reused on retry) so a repeat never moves
  fabric twice.
- **Booking**: open production orders reserve their planned fabric until issues cover it. «Залишки» shows per pair
  what is booked («У броні»), free («Вільно»), what to order and the orders behind the booking.
- **Issue to an order item** by actual cutting: the products cut and the real pairs; never more than a pair holds
  («Не вистачає 2 м: на складі 12 м.» refuses the whole issue). The item plan is saved at the first issue
  («Оновити план» refreshes it). «Повернення на склад» returns unused metres of a pair from an item.

## Main operations

| Task                                           | Operations                                                                                                                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Balances                                       | `getFabricStock`, choices for forms `getFabricStockChoices`                                                                                                                           |
| Movements journal                              | `getFabricMovements` (text search, period, kind, `supplierId`), history `getFabricMovementHistory`                                                                                    |
| Opening / receipt / one-off issue / correction | `openFabricStock`, `receiveFabric`, `issueFabric`, `adjustFabricStock`                                                                                                                |
| Edit / void / restore / reverse                | `editFabricMovement`, `voidFabricMovement`, `restoreFabricMovement`, `reverseFabricMovement`                                                                                          |
| Issue to order items                           | `getFabricIssueItems`, `getFabricIssueItem`, `issueFabricToItem`, `refreshFabricItemPlan`; item tab `getProductionItemFabric`, `getFabricAvailability`, `returnItemFabric`            |
| Consumption for a period                       | `getFabricConsumption`                                                                                                                                                                |
| Reports                                        | `getFabricPlanFact` («План і факт»), `getFabricBooking` («Бронь і що замовити»), `getFabricValuation` («Вартість складу», owner only), `getHardwareOrder` («Фурнітура до замовлення») |

## Rules for changes

- Show pair (fabric + colour), metres, date and document before any movement; one `operationId` per movement.
- `transferFabricStock` («Перенесення з v133») **replaces the whole stock**: never without the owner's direct order.
- `deleteFabricStock` removes a pair: only on a direct request.
- «Фактична витрата» of a task item is `issueFabricToItem` / `createFabricIssue` without `issuedQuantity` and with `lines[].usedOn` (the day of each row); any held pair, a planned part only to mark «заміна». Correct or remove a row through its movement: `editFabricMovement` / `voidFabricMovement` with the `revision` from `getProductionItemFabric` (`issues[].lines[].movements[]`), never a new usage row.
