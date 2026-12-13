# Admin React: «Дзвінки Binotel»

**Status:** implemented 2026-12-13. **Backend:** BreviERP TEL-001 (module Telephony, merged in BreviERP #259). **Owner decision:** client correction 45 item 2, «історія дзвінків у картці клієнта за весь період».

## Scenarios

- **SC-01 Client card tab «Дзвінки».** With «Бачить» on `calls` the client card has the tab «Дзвінки»: every call of the client's contact phones for all time (no card period), newest first, 20 per page, columns «Дата і час» (Kyiv), «Тип» (Вхідний, Вихідний, Пропущений in red), «Номер», «Менеджер» (with the internal number), «Результат» (with the talk and wait length), «Запис».
- **SC-02 Filters.** Chips «Усі», «Вхідні», «Вихідні», «Пропущені»; a change goes back to page 1.
- **SC-03 New calls.** The tab asks again every 20 seconds while the window is focused (polling, no SSE: the admin notification rule).
- **SC-04 «Слухати».** On an answered call with talk the button asks the server for a fresh link and plays it in place; the server's Ukrainian text is shown on 409/503 (no recording, Binotel not connected or failing).
- **SC-05 Empty list.** The empty table says why: Binotel is not connected, the client's contacts have no phone, or there are no calls.
- **SC-06 «Адміністрування → Телефонія Binotel».** Page `telephony-settings` (`/admin/telephony`): only the problems of the connection, each with its reason and what to do (no key and secret, no webhook token, the last error of the task), the history progress while it loads, numbers seen in calls without a manager (warning, «Прив’язати»), and the table of internal numbers.
- **SC-07 Internal numbers.** «Додати номер», «Прив’язати» and a row open `ReferenceEditorDrawer`: number (1–10 digits, fixed after creation) and manager (active Admin and Manager users); «Видалити» in the read-only footer. Editing needs «Редагувати»; every mutation has a pending lock; the server's text is shown on 409.

## Decisions

- New libs `libs/admin/telephony/{model,data-access,feature}`; the client card imports only `CustomerCalls` from the feature's public API.
- Lines create/update/delete carry no `requestId`: they are idempotent by the unique number on the server (a repeat is 409 «уже прив’язано», a repeated delete 404).
- No new ADR: the same React, RTK Query and polling choices as the rest of the admin.

## Audit 2026-12-13

- Structure: `npm run architecture:structure` clean; every folder ≤ 6 production files; the largest component is 126 lines; state and actions of the drawer live in `use-internal-line-editor.ts`, pure rules in `model/`.
- Boundaries: the client card uses only `@admin/telephony/feature` `CustomerCalls`; the API only through the typed `openapi-fetch` client in `data-access`.
- Access: `calls` (tab) and `telephony-settings` (menu, route, edit controls through `usePageRights`) match the backend `AccessCatalog`.
- UI rules: problems only with their reason, no «all OK» badge; editing in `ReferenceEditorDrawer`; every mutation has a pending lock.
