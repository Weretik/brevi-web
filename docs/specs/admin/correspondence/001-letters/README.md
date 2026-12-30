# Admin React: «Листування» і «Нерозібрані листи»

**Status:** implemented 2026-12-30. **Backend:** BreviERP MAIL-001 (module Correspondence, ADR-0028). **Client decision:** correction 77, answers of 29.12.2026.

## Scenarios

- **SC-01 Client card tab «Листування».** With «Бачить» on `correspondence`: letters with every e-mail of the card for all time, newest first, 20 per page, chips «Усі / Отримані / Надіслані».
- **SC-02 Lead card.** The same list under the tasks of the lead card. After a lead becomes a client the letters are seen in the client card, because the server finds them by the e-mails.
- **SC-03 A letter.** A row opens a side panel with people, time, the text and files. The text is plain: no HTML, no outside pictures.
- **SC-04 A file** is read from Gmail when pressed and saved under its name; a refusal shows the server's text.
- **SC-05 Empty list** says why: no mailbox is connected, the card has no e-mail, or there are no letters.
- **SC-06 «Нерозібрані листи»** (`/crm/unsorted-letters`, page `unsorted-letters`): only the signed-in person's own letters that no card or several cards fit, with the reason in the row, search and «Сховані».
- **SC-07 Attaching.** The panel lists the cards that share the address and searches all clients and leads. The person picks; nothing is chosen for them. One letter moves, others with the same address stay.
- **SC-08 Hiding and returning** one letter or ticked ones; a letter attached by mistake is given back from the card by the owner of the mailbox.
- **SC-09 The own mailbox:** «Підключити пошту» goes to Google and back, the answer is shown once; problems only, with what to do; «Відключити» asks first and keeps loaded letters.

## Decisions

- New libs `libs/admin/correspondence/{model,data-access,feature}`; the client card and the app import only `CardLetters` and the routes.
- The lead card gets the section from the app, as it gets tasks, so leads do not depend on this feature.
- Attach, hide and return carry no `requestId`: they set a state, so a repeat changes nothing on the server. Each has a pending lock.
- The panel stays open after an action and says what happened (the drawer rule).
- No polling: letters are read by the server every 15 minutes, the lists ask again when opened.
- No new ADR: the same React and RTK Query choices as the rest of the admin.

## Audit 2026-12-30

- Structure: `npm run architecture:structure` clean; every folder has at most six production files; components are under 150 lines, state lives in `use-mailbox.ts`, `use-unsorted-letters.ts`, `use-sort-letter.ts`, `use-card-options.ts`, texts and rules in `model/`.
- Boundaries: the API only through the typed `openapi-fetch` client in `data-access`; cards are searched through the public data-access of counterparties and leads.
- Access: `correspondence` (tab, lead section) and `unsorted-letters` (menu, route, actions through `usePageRights`) match the backend `AccessCatalog`.
- Found and fixed: the card search said «Введіть щонайменше 2 літери» also when nothing was found.
- Checked in a browser against a local BreviERP with test letters: both e-mails of a lead, attaching a shared address to one of two clients, the other client stays empty, hiding, giving back, disconnecting, and the Google address with the read-only right.
