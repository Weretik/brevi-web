# Admin «Угоди»: retro bonus, stage list, responsible employee, delete

**Status:** implemented 2026-12-14 (branch `feat/deal-retro-bonus-stages`). **Backend:** BreviERP DEAL-003 (same branch name). **Source:** the client's answers of 2026-12-14 (п. 5–8) to the open questions of [002](../002-deal-create-edit/README.md). Replaces 002's typed responsible and stage.

## Decisions

- **Retro bonus.** The form has «Ретробонус» (empty is 0, not above the deal's sum) and shows «Сума для зарплати» = сума − ретробонус, read only. The card head shows the full sum large and, with a retro bonus, «Ретробонус … · для зарплати …» under it.
- **Stage only from the list.** «Етап» is a select of «Етапи угод» (`getDealOptions.stageNames`); an imported deal whose stage is not in the list shows it as one more item with a note, so it can stay. «Етапи угод» (button on the page, right «Редагувати») is a side panel with the rows in order: rename, up, down, remove, «Додати етап»; a name twice (case ignored) is refused before saving; «Зберегти» sends the whole list (`saveDealStages`).
- **Responsible is an employee.** «Відповідальний» is a select of active managers and admins (`getDealOptions.responsibles`) and «Не обрано». An imported deal whose KeepinCRM name matched no one shows the name in the helper text and keeps it until an employee is chosen. The name is in the table, so also on the client card tab.
- **Delete.** «Видалити» in the read-only footer of the deal panel (right «Видаляти» on `deals`; Admin by default) opens a confirmation that reads `getDealLinks` and warns «До угоди прив’язано: …» when other modules link records (none yet); «Видалити» sends the card's `version` (`deleteDeal`), closes the panel and refreshes the lists; a 409 shows the server text.

## Scenarios

- **SC-01** Edit: choose a stage and an employee from the lists, type a retro bonus: the form shows the salary sum; «Зберегти» sends `stageName`, `responsibleUserId`, `retroBonus` and the version.
- **SC-02** «Етапи угод»: add «Узгодження макету», move it up, save: the list is sent in that order.
- **SC-03** The client card tab shows the responsible employee.
- **SC-04** An admin deletes a deal after a confirmation that names the linked records.
- **SC-05** Without «Видаляти» there is no «Видалити»; without «Редагувати» there is no «Етапи угод».

## Structure

- Model: `deal.ts` (+ `responsibleUserId`, `retroBonus`, `salaryBase`, `DealResponsibleOption`, `DealLink`, `deletedInBrevi`), `deal-form.ts` (employee, retro bonus check), new `deal-sums.ts` (line and deal sums, retro bonus, salary sum; split out of `deal-form.ts`, which neared 200 lines).
- Data access: `deleteDeal`, `getDealLinks`, `saveDealStages`.
- Feature: `form/deal-responsible-field.tsx`, the stage select in `deal-stage-fields.tsx`, retro bonus and salary sum in `deal-form-fields.tsx`; `delete/` (`use-deal-delete.ts`, `deal-delete-dialog.tsx`); `stages/` (`use-deal-stages.ts`, `deal-stages-drawer.tsx`).

## Tests

`deals-page.component.test.tsx` (SC-01, SC-02, SC-04, SC-05), `customer-deals.component.test.tsx` (SC-03), `deal-form.test.ts`, `deal-sums.test.ts`, `deal-format.test.ts`, `deals-response.unit.test.ts`.

## Audit 2026-12-14

- Every new action is behind its right of `deals` («Видаляти» for delete, «Редагувати» for «Етапи угод»), as the backend enforces.
- Files stay under the limits: `deal-form.ts` was split into `deal-sums.ts` before it passed 200 lines; new components are under 110 lines; `npm run architecture:structure` passes with no new deviation; `components/` holds only subfolders.
- Mutations have a pending lock; delete and the stage list are guarded by version and a whole replace on the server, so they need no `requestId`.
- No finding left open.
