# Production («Швейний цех»)

Source: BreviERP feature cards `production/*`. Roles: head of the workshop (`WorkshopChief`), Admin, Director;
managers see their orders and dates.

## Production orders («Виробничі завдання», `ProductionOrders`, `ProductionOrderTracking`)

- An order is made from a **saved КП «під запит»** («Передати в цех»: `getProductionQuoteSources`,
  `getProductionQuoteDraft`, then `createProductionOrder`). It keeps a snapshot of the КП items, the sewing rate and
  the planned fabric. Each item takes its **season and sewing rate from the model** of the catalogue
  (`getProductionQuoteDraft` items carry `season`; `seesSewingRate` says whether the signed-in user sees the rate);
  never zero for a catalogue model. Admin and the Director also see the КП price kept for reports.
- **Client of a new order** is a counterparty card: `createProductionOrder` takes `customerPublicId` (required; find
  it with `listCustomers`), never a typed name. The draft's `customer` is the card of the КП (null when the КП client
  was typed by hand). Saving the order also relinks the КП to that card and writes the card's name into it; items and
  prices of the КП do not change.
- **Item stages** in order: Нове → Тканина замовлена → Тканина в наявності → Крій → Нанесення → Пошив → Готово до
  відвантаження → Фактично відвантажено → Завершено. Ticking «Завершено» ticks every earlier stage
  (`setProductionItemStages`).
- **Shipments** (`createProductionShipment`, `cancelProductionShipment`; `confirmProductionShipment` gives the real
  pieces of old orders marked «Кількість не підтверджена»). An order closes when everything is shipped
  (`closeProductionOrder`) or is cancelled with a reason (`cancelProductionOrder`); `reopenProductionOrder`.
- Item colours only from «Кольори» (`getProductionColors`). Files on the CDN per order and item
  (`uploadProductionOrderFile`, multipart: admin only). One Telegram message to the workshop group
  (`sendProductionOrderTelegram`). Print with model passports (`getProductionOrderPassports`): the admin prints the task sheet like the paper
  workshop form (sample Ц-00083), each passport from a new A4 page; printing is done in the browser, not the CLI.
- Lists: `getProductionOrders` (client, period, model, fabric, colour, season, `sort`), `getProductionModelSummary`
  («Зведення за моделями»), `getProductionOrder`, `getProductionOrderHistory`. Soft delete and copy:
  `deleteProductionOrder`, `copyProductionOrder`.

## Workshop references (`WorkshopStaff`, `FabricNorms`)

- Workers of the workshop (they do not sign in): `getWorkshopStaff`, `createWorkshopEmployee`,
  `setWorkshopEmployeeActive`.
- **Fabric norms** per sewing model (metres per product): `getFabricNorms`, `saveFabricNorm`; model compositions
  (lining, insulation, fleece…) `getModelCompositions`. Norms drive the stock booking of open orders.

## Work log, forecast, hours, pay

- **«Журнал робіт»** (`ProductionWork`): a worker sewed or cut pieces of an item on a day; the item's sewing rate is
  kept with the record. Above the item quantity it is «понад план» with a reason. A record is never edited: a wrong one
  is cancelled with «Скасувати запис» and a reason (`voidProductionWork`). After a rate change `recalculateProductionWork`
  moves open months to the new rate. `getWorkLog`, `createProductionWork`, `getProductionItemWork`.
- **«Прогноз пошиття»** (`ProductionForecast`): «Нове» orders still being sewn in a saved queue with the approximate
  end date from work left and capacity; `getSewingForecast`, `saveSewingForecastQueue`.
- **«Робочий час»** (`Timesheet`): hours per worker per day in 15-minute steps; `getTimesheetDay`, `saveTimesheetDay`.
- **«Табель»** (`Timesheet`): a month as workers by dates with worked days and hours; `getTimesheetMonth` (`month` = `РРРР-ММ`). A mark is changed with `saveTimesheetDay`.
- **«Зарплата»** (`Payroll`): per month what each worker earned from the work log (sewing, cutting, bonus, master and
  chief shares, embroidery, adjustments), was paid and is due; shares from «Параметри ціноутворення». Payments,
  adjustments, «Видано» and closing are Admin only; a closed month is locked (`closePayrollMonth`,
  `reopenPayrollMonth`). `getPayrollMonth`, `getPayrollEmployee`, `createPayrollPayment`, `createPayrollAdjustment`.

## Reports

- «Звіти цеху» (`getWorkshopReport`, Admin, whole months, at most 12): output at the КП price, pay, pay per 8 hours,
  fabric issued, stock value; optionally against a second period.
- «Огляд виробництва» (`getWorkshopDashboard`): «Нове» orders by their slowest item, late ones, ready to ship, hours.
- «Архів цеху» (`getWorkshopArchive`): read-only old «Цех» lines.

## Rules for changes

- Stages, shipments, closing and cancelling change what the workshop and the director see at once: confirm each.
- Payroll payments and closing a month are money: show worker, month, sum and get an explicit «да».
- Imports (`importProductionOrders`, `importProductionWork`, `importPayrollPayments`, …) are one-time transfers from
  the old «Цех»: not for daily work.
