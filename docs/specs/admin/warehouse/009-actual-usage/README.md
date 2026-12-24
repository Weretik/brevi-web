# Admin: «Фактична витрата» of a task item

**Status:** implemented 2026-12-21.

**Backend:** [WH-011 in BreviERP](https://github.com/Weretik/BreviERP/tree/master/docs/sdd/specs/warehouse/011-actual-usage) (optional cut count, a day on every line, movements of each issue line on the item card).

**Source:** client acceptance sheet, item 39 (Yulia): instead of «Видати тканину» the head of the workshop records what an item really used; the owner's go «начинай делать доработки и правки» (2026-12-21).

**Feature card:** [«Склад тканин»](../../../../features/admin/warehouse.md), [«Швейний цех»](../../../../features/admin/production.md). Follows [stage 4, issue by actual cutting](../003-issue-by-cutting/README.md).

## Scope

- The «Тканина» card of an item has the block «Фактична витрата»: one row per movement (day, fabric, colour, metres, «Планова» / «Заміна» / «Немає в плані», who), newest day first; voided rows stay greyed as «скасовано». The plan table above is not changed by it.
- «Додати витрату» opens rows: any fabric and colour the stock holds, metres, «Шар виробу», «Дата витрати» (today by default, a new row takes the day of the last one) and a note. «Списати» spends every row at once with no cut count and no check step; the metres of one pair may still not exceed its stock.
- «Виправити» opens the movement edit of «Рух тканини» (day, metres, another held pair) and «Скасувати» its cancel dialog: the same movement changes with a revision, so nothing is spent twice. Both need the right to move the stock and an open task.
- «Видача на завдання» in «Склад тканин» shows the same card. «Сторно видачі» of a whole package and the plan-and-fact check step are gone.
- **Plan and fact apart (2026-12-23, the owner's request).** The card is two equal blocks, «План: запланована тканина» and «Факт: списана тканина», each with a total and a one-line hint. «Перенести план у витрату» opens the usage form filled with the planned parts still booked; nothing is spent before «Списати». A part covered by any row is not offered again. The first row of a planned part lifts its whole booking.
- **Usage lifts the booking, layers apart, returns of the rest (2026-12-24, sheet items 72, 40, 41).** Nobody is asked what a fabric replaced: the server finds the planned part (WH-D71…D73), and «Додаткова» is gone. With several fabrics of one layer still booked the form says their booking stays until they are written off or the item is «Завершено». The items table and the «Факт» total count the planned fabrics only, per layer; other fabrics are shown apart. «Повернути на склад» asks what was really used, starts from «all of it» and returns only the rest.

## Acceptance

| ID   | Check                                                                                                                        | Test                                                                                                                                                                            |
| ---- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AU-1 | Rows of any held pair go out with their own days and no cut count.                                                           | `libs/admin/warehouse/model/src/forms/item-issue/item-issue-form.test.ts`, `libs/admin/warehouse/feature/src/components/item-issue/item-issue-drawer.component.test.tsx`        |
| AU-2 | The card lists the movements of active issues with «Виправити» and «Скасувати».                                              | `libs/admin/warehouse/model/src/mappers/movements/item-usage-rows.test.ts`, `libs/admin/warehouse/ui/src/panels/item-fabric/item-fabric-usage-table.component.test.tsx`         |
| AU-3 | Only the workshop sees «Додати витрату» on a task.                                                                           | `libs/admin/production/feature/src/pages/orders/production-order-page.component.test.tsx`                                                                                       |
| AU-4 | «Перенести план у витрату» fills the parts still booked, never offers what was written off, and spends only after «Списати». | `libs/admin/warehouse/model/src/forms/item-issue/plan-transfer.test.ts`, `libs/admin/warehouse/feature/src/components/item-issue/item-issue-drawer.component.test.tsx`          |
| AU-5 | Plan and fact are two equal blocks; the transfer needs the right and something left to write off.                            | `libs/admin/warehouse/ui/src/panels/item-fabric/item-fabric-card.component.test.tsx`                                                                                            |
| AU-6 | A row names no planned part; another fabric with several open ones only informs.                                             | `libs/admin/warehouse/model/src/forms/item-issue/item-issue-form.test.ts`                                                                                                       |
| AU-7 | The return takes written off minus used, and nothing by default.                                                             | `libs/admin/warehouse/model/src/forms/item-issue/item-return-form.test.ts`                                                                                                      |
| AU-8 | Other layers never enter the plan and fact of the planned fabric.                                                            | `libs/admin/production/model/src/queries/order-items/production-item-fabric.unit.test.ts`, `libs/admin/warehouse/ui/src/panels/item-fabric/item-fabric-card.component.test.tsx` |

## Access

No new page or action: the same right as the issue before (`access:production-orders` to read; head of the workshop and Admin change the stock).
