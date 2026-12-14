# Admin React: «Угоди» — create and edit deals

**Status:** implemented 2026-12-13. **Backend:** BreviERP DEAL-002 (`docs/sdd/specs/deals/002-deal-create-edit/README.md`, PR Weretik/BreviERP#255): `createDeal`, `editDeal`, `getDealOptions`, and `version`, `changedInBrevi` on the card. **Source:** client correction (Юлія Миколаївна, п. 3): a deal is created from the client card or on «Угоди» with a chosen client; it is the same deal in both places and is edited in both. Builds on [001](../001-deals-page/README.md), whose «read only» this replaces.

## Rules

- **R-01** «Нова угода» on «Угоди» (header, with «Створювати» on `deals`) opens the side panel `ReferenceEditorDrawer` (`?deal=new`). Fields: «Назва», «Клієнт» (active clients of «Контрагенти», search from two letters, required), «Відповідальний», «Воронка», «Етап» (free text with the names in use as suggestions, `getDealOptions`), «Результат» (Відкрита / Успішна / Неуспішна / В архіві), «Відкрита», «Закрита» (dates; empty opening = today), «Товари» (назва, код, к-сть, ціна; the sum of a line is к-сть × ціна), «Сума» (the sum of the goods; typed only without goods), «Валюта» (UAH), «Коментар». After «Створити угоду» the new deal opens in the panel and the list refreshes.
- **R-02** The client card tab «Угоди» has «Нова угода» (with «Створювати» on `deals`, checked through `PageRightsScope page="deals"`); the panel opens with this client chosen; after saving the tab list refreshes. The deal is the same one «Угоди» shows.
- **R-03** In the deal panel «Редагувати» (with «Редагувати» on `deals`) turns the card into the same form with every field and line. «Зберегти» sends the card's `version`; a 409 shows the server's text («Угоду вже змінив хтось інший. Оновіть сторінку.»); «Скасувати» goes back to the card.
- **R-04** A deal with a client keeps one (required); an imported deal whose client was never found shows KeepinCRM's name under «Клієнт» and may be saved without choosing one.
- **R-05** The form checks what the server checks (title, client, numbers ≥ 0, three-letter currency, closed not before opened) with Ukrainian messages; the server's 400 text is shown too.
- **R-06** «Нова угода» keeps one `requestId` while the same values are retried and makes a new one after a success (idempotency rules); the button is locked while saving.
- **R-07** The card says where the deal is from: «Угода, створена в Brevi», «Угода з KeepinCRM», or «Змінено в Brevi: «Оновити з KeepinCRM» її не перезаписує.». The import line adds «змінені в Brevi залишено N» when there are any. Results are shown in Ukrainian in the card and the table.
- **R-08** The stage chip offers the stages in use from `getDealOptions` plus those seen in the list.

## Scenarios

- **SC-01** A manager creates a deal on «Угоди» with a client and two goods: the sum is the goods' sum; the deal appears in the list and on the client's tab.
- **SC-02** From the client card «Нова угода» opens with the client chosen; saving adds it to the tab.
- **SC-03** A double click on «Створити угоду» sends one request (locked) with one `requestId`.
- **SC-04** A manager edits an imported deal's stage; the request carries the version; the card shows «Змінено в Brevi».
- **SC-06** Without «Створювати» there is no «Нова угода»; without «Редагувати» no «Редагувати».

## Tests

- `model/src/deal-form.test.ts` (sums, checks, dates, unlinked client), `model/src/deal-result.test.ts`, `model/src/deal-format.test.ts` (import line).
- `data-access/src/deals-response.unit.test.ts` (version, changedInBrevi, options).
- `feature/src/pages/deals-page.component.test.tsx` (SC-01, SC-03, SC-04, SC-06) and `feature/src/components/list/customer-deals.component.test.tsx` (SC-02, rights on the tab).

## Open (questions to the client)

_Answered 2026-12-14 (п. 5–8): see [003](../003-deal-retro-bonus-stages-staff-delete/README.md)._

The client's text was cut off: which other fields does a deal need (payment, delivery date, link to a КП or a production order)? Should stages and funnels be a fixed list, «Відповідальний» a Brevi user, and may deals be deleted?

## Audit 2026-12-13

Final audit against the frontend rules: the deals libraries keep `model` (pure form rules with specs) → `data-access` (typed `openapi-fetch` client only) → `feature`; every new file is under the size limits (components < 150 lines, hooks and models < 200) and every folder holds at most six production files (`architecture:structure` passed); editing is in `ReferenceEditorDrawer`; every new button follows «Права доступу» on `deals` (page and client card); a create keeps one `requestId` per attempt and the save button is locked while pending; no catch-all folders. Evidence: 116 tests, typecheck, lint, docs check.
