# Admin React: «Відправки» і «Нова пошта»

**Status:** implemented 2026-12-19. **Backend:** BreviERP SHP-001 (module Shipping, BreviERP #272). **Owner decision:** client correction 10 of 19.12.2026 (Юлія), «вкладка Відправки: адреси доставки і ТТН Нової пошти».

## Scenarios

- **SC-01 Tab «Відправки».** With «Бачить» on `shipments` the client card has the tab «Відправки» for all time (no card period): «Адреси доставки» above, «Відправки» below.
- **SC-02 Addresses.** The default address first with «Основна». «Додати адресу» and a row open `ReferenceEditorDrawer`: kind (відділення, поштомат, кур'єр), city, branch or locker number or street, recipient, phone (`0XXXXXXXXX` or `380XXXXXXXXX`), label, comment; «Зробити основною» and «Видалити» in the read-only footer. The first address becomes the default on the server.
- **SC-03 Add a waybill.** «Додати ТТН» is disabled until the client has an address (tooltip says why). The drawer starts with the default address and today: waybill number (14 digits, spaces allowed), date (not in the future), seats (1–99), address, comment. The create carries a `requestId` kept while the same values are retried.
- **SC-04 Edit or delete a waybill.** A row opens the drawer read-only with the address copy it was sent to; «Редагувати» and «Видалити» by the rights. A received waybill cannot be edited (no «Редагувати», an info line says why).
- **SC-05 List.** 20 per page, newest sent first; chips «Усі», «В дорозі», «Отримані»; a change goes back to page 1. Columns «ТТН» (`20 4501 2345 6789`), «Відправлено», «Куди» (address and recipient, seats when more than one), «Статус» (Nova Poshta's own words, red for a return, deletion or a missing waybill; the planned or received date below), «Перевірено», and «Оновити статус».
- **SC-06 «Оновити статус».** Asks Nova Poshta now; the server's Ukrainian text is shown in the tooltip on failure (not connected, Nova Poshta down).
- **SC-07 Not connected.** Without the API key the tab warns that statuses are not refreshed; numbers and addresses still work.
- **SC-08 «Адміністрування → Нова пошта».** Page `nova-poshta-settings` (`/admin/nova-poshta`): only problems with their reason (no API key, the last error, the task never ran while waybills wait), then waybills tracked of all and the last run. The key itself is never shown.

## Decisions

- New libs `libs/admin/shipping/{model,data-access,feature}`; the client card imports only `CustomerShipments` from the feature's public API.
- The tab's controls ask about the page `shipments` through `PageRightsScope`, since the card's route is another page.
- Create of an address and of a waybill carry a `requestId`; update, default and delete are idempotent on the server.
- No polling: statuses change hourly through the background task, and «Оновити статус» asks at once.
- No link to a production order yet; it can be added later without changing the tab.
- No new ADR: the same React, RTK Query and drawer choices as the rest of the admin.

## Audit 2026-12-19

- Structure: `npm run architecture:structure` clean; every folder ≤ 6 production files; components under 150 lines, the drawers' state in `use-address-editor.ts` and `use-shipment-editor.ts`, pure rules in `model/`.
- Boundaries: the client card uses only `@admin/shipping/feature` `CustomerShipments`; the API only through the typed `openapi-fetch` client in `data-access`.
- Access: `shipments` (tab, its controls through `PageRightsScope`) and `nova-poshta-settings` (menu, route) match the backend `AccessCatalog`.
- UI rules: problems only with their reason, no «all OK» badge; editing in `ReferenceEditorDrawer`; every mutation has a pending lock.
- Re-audit 2026-12-19 (after merge): the controller hooks `use-address-editor.ts` and `use-shipment-editor.ts` sat in `components/` and had no tests of their own; they moved to `feature/src/hooks/` (code organization: controllers in `hooks/`) and got unit tests for create with a kept `requestId`, edit, «Зробити основною» and delete. The model tests were renamed `*.unit.test.ts` (testing rules). The backend half of the same audit is BreviERP SHP-001, branch `fix/shipping-files-audit-findings`.
