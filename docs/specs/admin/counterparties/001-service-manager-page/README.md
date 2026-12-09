# Counterparties 001 — «Контрагенти» in «Менеджер сервісу»

**Status:** implemented 2026-12-09 (frontend). **Decision:** the product owner approved the plan on 2026-12-09. **Backend:** BreviERP moves the access page `counterparties` to the «Менеджер сервісу» group of `AccessCatalog` and adds `/api/counterparties/customers` and `/api/counterparties/suppliers`; after the contract sync `@admin/counterparties/data-access` calls only `/api/counterparties/*`. **Leads:** the product owner decided on 2026-12-09 that «Контрагенти» gets no «Ліди» tab; leads stay only in the separate «Ліди» section.

«Загальні довідники → Контрагенти» ([016](../../references/016-counterparties/README.md)) becomes a page of the service manager and gets its own feature libraries `libs/admin/counterparties/{model,data-access,ui,feature}`. The tabs, lists, cards ([020](../../references/020-counterparty-cards/README.md)) and side panels stay as they are. It is a move, not a redesign.

## Rules

- **R-01:** The page is `/crm/counterparties` with the tabs «Клієнти» (default, no `?tab=`) and «Постачальники» (`?tab=suppliers`). The cards are `/crm/counterparties/clients/:customerId` and `/crm/counterparties/suppliers/:supplierId`; their back buttons read «Контрагенти · Клієнти» and «Контрагенти · Постачальники» and return to that tab.
- **R-02:** The menu shows «Контрагенти» in «Менеджер сервісу» right after «Мої завдання» and no longer in «Загальні довідники». The access page stays `counterparties`; «Бухгалтерія → Контрагенти» does not change.
- **R-03:** Every old address keeps working: `/references/counterparties` (suppliers tab when no `?tab=`; `?tab=clients`, `?supplier=<id>` and the Director's `?tab=purchases` keep their meaning), `/references/counterparties/suppliers/:id`, `/references/supplier`, `/crm/clients`, `/crm/clients/new`, `/crm/clients/:id`. Every redirect keeps the query; `?tab=` of the default tab «Клієнти» is dropped; `/references/supplier` sets `?tab=suppliers` and `/crm/clients`, `/crm/clients/new` open «Клієнти»; an old supplier card address whose ID is not a positive whole number opens the suppliers tab. The old address is checked against the `counterparties` access page.
- **R-04:** Clients and suppliers code lives only in `@admin/counterparties/*`; `@admin/clients` is removed. Other domains (references, products, КП, вишивка, завдання) read suppliers and clients from `@admin/counterparties/data-access` and open a supplier through the app slot `useOpenSupplierCard` (`@admin/shared/ui`); no other domain's `feature` imports `@admin/counterparties/feature`. Shared «Цех» list parts stay in `@admin/references/ui`.
- **R-05:** The tabs «Клієнти» and «Постачальники» are a list in the feature `model` (order, labels, default). «Контрагенти» has no «Ліди» tab: leads live only in the «Ліди» section.

## Scenarios

- **SC-01 / R-01:** Given the page, the tabs read «Клієнти», «Постачальники»; a click on «Постачальники» sets `?tab=suppliers`, and «Клієнти» clears it.
- **SC-02 / R-02:** The menu of «Менеджер сервісу» ends with «Мої завдання», «Контрагенти» (`/crm/counterparties`), and «Загальні довідники» has no «Контрагенти».
- **SC-03 / R-03:** Each old address opens its new address with the query kept and without `?tab=clients`; `/references/supplier?search=a` opens `/crm/counterparties?search=a&tab=suppliers`; `/references/counterparties/suppliers/abc` opens the suppliers tab; `/references/supplier` inside the shell opens the suppliers tab.
- **SC-04 / R-04:** Lint, typecheck and the focused tests of the touched projects pass with no `@admin/clients` import left; `npm run architecture:structure` passes.

## Design

- Libraries: `@nx/workspace:move` renamed `admin-clients-*` to `admin-counterparties-*` (tags `scope:admin`, `domain:counterparties`); supplier files moved from `references/*` by role (`model/{entities/parties,forms,mappers,queries,validators}`, `data-access/{api/slices,contracts,mappers,validators,errors}`, `ui/{tables,components,dialogs,panels}`, `feature/{pages,components,hooks}/suppliers*`); `ReferenceEditorDrawer` moved to `references/ui/src/components/reference-editor/`.
- Dependency direction: `counterparties/*` may use `references/{model,ui,data-access}`; `references/feature` and `products/feature` use only `counterparties/data-access` (`useListSuppliersQuery`) and open a supplier through `useOpenSupplierCard` from `@admin/shared/ui`, which the app wires to `useSupplierPreview` in `apps/admin-react/src/app/slots/counterparties/supplier-card-slot.tsx`. A feature never imports another domain's feature. To keep the graph acyclic, `useReferenceListFilters` moved to `references/ui/hooks`, and `SupplierNameButton` stays in `references/ui`.
- Routes: `createCounterpartiesRoutes({ useCustomerCardAccess, useSupplierCardAccess })` owns the page, both cards and all old addresses; `createReferencesRoutes()` no longer has counterparties.
- No mutation changes: the existing pending locks and `requestId` handling of client create, contact, revise and merge move unchanged.

## Tasks

| ID    | Task                                                                            | Status |
| ----- | ------------------------------------------------------------------------------- | ------ |
| TS-01 | Rename the clients libraries to counterparties with the Nx move generator       | done   |
| TS-02 | Move supplier code from references and update every importer                    | done   |
| TS-03 | Page, tab list, paths, routes and redirects in `counterparties/feature`         | done   |
| TS-04 | Menu, page access and app tests                                                 | done   |
| TS-05 | Feature map and architecture docs                                               | done   |
| TS-06 | Switch the data-access calls to `/api/counterparties/*` after the contract sync | done   |

## Tests

- `libs/admin/counterparties/feature/src/counterparties.routes.component.test.tsx` (SC-03)
- `libs/admin/counterparties/feature/src/pages/counterparties/counterparties-page.component.test.tsx` (SC-01, R-03)
- `libs/admin/counterparties/feature/src/model/{counterparties-tabs,counterparty-paths}.unit.test.ts` (R-01, R-03, R-05)
- `apps/admin-react/src/app/router/navigation/navigation-config.unit.test.ts`, `access/page-access.unit.test.ts`, `routes/app-router.integration.test.tsx` (SC-02, SC-03)
