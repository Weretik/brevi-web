# Admin: «Листування» і «Нерозібрані листи»

**Status:** implemented 2026-12-30. The requirements are in [specification 001](../../specs/admin/correspondence/001-letters/README.md). The backend decisions are in the BreviERP specification MAIL-001 and ADR-0028 (the Correspondence module, Gmail reading, background task «Листування Gmail»). The consumed contract is the [OpenAPI snapshot](../../contracts/openapi/openapi.json) (`getCustomerLetters`, `getLeadLetters`, `getLetter`, `getLetterAttachment`, `getUnsortedLetters`, `getUnsortedLetter`, `getUnsortedLetterAttachment`, `attachLetter`, `hideLetters`, `returnLetters`, `getMyMailbox`, `connectMyMailbox`, `disconnectMyMailbox`).

Two pages of «Права доступу»: `correspondence` (the letters inside client and lead cards) and `unsorted-letters` (`/crm/unsorted-letters`, «Менеджер сервісу → Нерозібрані листи»; «Редагувати» sorts letters and connects the mailbox). Both are for Admin and Manager by default.

- **«Листування» of a card:** the tab `?tab=letters` of the client card (all time, no card period) and the section under the tasks of the lead card. Letters with any e-mail of the card, 20 per page, newest first, chips «Усі / Отримані / Надіслані». A row shows received or sent, the manager's mailbox, the time in Kyiv, the subject, with whom, the first words and whether it was attached by hand. The empty list says why: no mailbox connected, no e-mail in the card, or no letters.
- **A letter** opens in a side panel: from, to, copies, the text and the files. HTML and outside pictures are never shown. A file is read from Gmail when pressed; the server's Ukrainian text is shown when Gmail refuses. The owner of the mailbox can send an attached letter back with «Повернути в нерозібрані».
- **«Нерозібрані листи»:** only letters of the signed-in person's own mailbox that no card or several cards fit, 50 per page, with search and «Сховані». The panel offers the cards that share the address and a search among all clients and leads; «Прив’язати» moves that one letter. «Сховати» and «Повернути» work for one letter and for ticked ones.
- **The own mailbox** on the same page: only its problem with «Підключити пошту», the history progress, the address and «Відключити» with a confirmation. Google returns to the page with `?gmail=`, which is shown once and removed from the address.

## Structure diagram

```mermaid
flowchart LR
  App[admin-react: menu, route in RequirePageAccess, card tab right, lead slot] --> Feature[correspondence feature: CardLetters, unsorted page, mailbox]
  Clients[counterparties feature: client card tab «Листування»] --> Feature
  Feature --> Model[correspondence model: letters, mailbox, texts]
  Feature --> DA[correspondence data-access: RTK Query]
  Feature --> Cards[counterparties and leads data-access: card search]
  DA --> Backend[BreviERP /api/correspondence]
```

## Code structure

```text
libs/admin/correspondence/
├── model/src/letter.ts, unsorted-letter.ts, mailbox.ts   # letters and cards; the letter that waits and why; mailbox problem, history, Google's answer
├── model/src/letter-format.ts                            # Kyiv time, labels, people, empty-list reason
├── data-access/src/letters-base-api.ts                   # tags and Ukrainian errors
├── data-access/src/{card-letters,unsorted-letters,mailbox}.api.ts   # a card's letters; own letters and sorting; own mailbox
├── data-access/src/letter-files.ts, letters-response.ts  # a file as a blob and its saving; contract → model
└── feature/src/
    ├── components/list/                                  # CardLetters, the list and the row used by both screens
    ├── components/letter/                                # side panel, the letter, its files, the letter of a card
    ├── components/unsorted/                              # toolbar, panel, «Прив’язати», card search and their hooks
    ├── components/mailbox/                               # own mailbox panel, its hook, «Відключити»
    ├── pages/                                            # «Нерозібрані листи» and its state
    └── correspondence.routes.tsx                         # /crm/unsorted-letters
apps/admin-react/src/app/router/{navigation/legacy-menu-work.ts,routes/admin-route-definitions.tsx}   # menu item, route, lead card slot
apps/admin-react/src/app/slots/leads/lead-letters-slot.tsx                                             # «Листування» of the lead card with its right
apps/admin-react/src/app/slots/counterparties/use-counterparty-card-access.ts                          # tab right `correspondence`
```

## Tests

`npx nx test admin-correspondence-feature`, `admin-correspondence-data-access`, `admin-correspondence-model`:

- `feature/src/components/list/card-letters.component.test.tsx`: rows, filter and pages, empty reason, the letter, a file and its failure, giving a letter back.
- `feature/src/pages/unsorted-letters-page.component.test.tsx`: the list with its reason, attaching, hiding, search, rights, the mailbox and Google's answer.
- `data-access/src/letters-response.unit.test.ts`, `model/src/letter-format.test.ts`, `model/src/mailbox.test.ts`.
- `libs/admin/counterparties/feature/src/pages/customers/customer-detail-page.component.test.tsx` and `apps/admin-react/src/app/router/navigation/navigation-config.unit.test.ts`: the tab and the menu item.
