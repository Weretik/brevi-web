# Admin «Швейний цех»: the task page without side windows

**Status:** implemented 2026-12-23. Source: the owner's request of 2026-12-23 («Виробничі завдання» side windows are confusing: a row opens a window, the item opens another one, the forms a third). The owner chose the current task page with the items table on top: a click on a row switches the item right on the page. Backend: no change, the existing operations of [stage 3](../003-order-tracking/README.md) and [SDD 012](../012-task-fabric-work-print/README.md) are used.

## Scenarios

| ID      | Scenario                                                                                                                                                                                                                                                                                                                        |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PRD-S81 | A row of «Виробничі завдання» opens the page of the task at once; there is no quick side panel. An old link `/production/orders?order=5` opens the page too. «Назад» returns to the list with the same search, filters, sort and page.                                                                                          |
| PRD-S82 | The task page keeps the header, the facts and the items table with all its columns. The card of one item is always open under the table: the first item by default, `?item=` names another. The chosen row is highlighted, and the card is titled «Позиція 1 з 3: Куртка». On a phone the rows are cards with the same figures. |
| PRD-S83 | A click (or Enter) on a row switches the item and keeps the tab. Tabs: «Опис», «Робота» (only with the sewing rate), «Тканина», «Файли», «Відвантаження». An old `tab=stages` opens «Відвантаження».                                                                                                                            |
| PRD-S84 | The stage bar is above the tabs. Whoever tracks the task clicks any stage, forward or back, and confirms. Others see the bar without buttons.                                                                                                                                                                                   |
| PRD-S85 | The button of the row says what it does: «Далі: Крій», for the last stage «Завершити».                                                                                                                                                                                                                                          |
| PRD-S86 | «Фактично відвантажено», on the bar or in the row, opens the quantity form at once while pieces are left; the stage is ticked by the server when all pieces are shipped.                                                                                                                                                        |
| PRD-S87 | «Файли» of an item shows only its own files: «Файли позиції» (sizes, application, photo) and «Інші документи» (the kind «Додатковий файл»), with the filter by kind. The files of the whole task stay only in the page block «Файли завдання».                                                                                  |
| PRD-S88 | The forms of an item (the item itself, shipment, fabric, work) open inside the card, not in a side panel. The header form and «Історія змін» stay side panels.                                                                                                                                                                  |
| PRD-S89 | Another item, tab, form or page while a form has unsaved changes asks «Не зберігати зміни?» first.                                                                                                                                                                                                                              |
| PRD-S90 | The result of an action on the item is shown in its card, an error in red. Cancelling a shipment asks first.                                                                                                                                                                                                                    |

## Decisions

- **Stage moves** (`itemStageMove`, `model/src/queries/orders`). Stages are independent ticks on the server and the current one is the furthest ticked. A stage after the current one is ticked; the current one is unticked; an earlier one becomes current, so the later ticks go away. The dialog offers changing only the one tick as a second choice, except at «Завершено», where the server ticks every stage itself.
- **Forms inside the page.** `InlineEditors` (`libs/admin/references/ui`, `reference-editor/inline`) is a context: a `ReferenceEditorDrawer` under it is drawn as a block in its place. The warehouse and work forms are unchanged and still open as side panels on their own pages. The provider learns from the forms whether one has unsaved changes.
- **«Інші документи» of an item** needs no server change: they are the item's files of the kind `Extra`, which already exists. No file is moved, and none is hidden: a file of the task is on the page, a file of an item is in the item.
- **List state** is kept in the history entry of the list (`location.state`), so it lives exactly as long as «Назад» can return to it.
- **«Права доступу»:** no new page or action. `canTrack`, `canEdit`, `canManageFiles`, `seesSewingRate` and the rights of `work-log` keep deciding what is shown.

## Evidence

Tests are listed in the [feature card](../../../../features/admin/production.md).
