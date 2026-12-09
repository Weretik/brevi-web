# Admin: Контрагенти

**Status:** implemented 2026-11-03 ([SDD 016](../../../specs/admin/references/016-counterparties/README.md)); moved to «Менеджер сервісу» as its own feature libraries 2026-12-09 ([counterparties 001](../../../specs/admin/counterparties/001-service-manager-page/README.md)).

`/crm/counterparties` («Менеджер сервісу → Контрагенти», right after «Мої завдання», access page `counterparties`) has the tabs «Клієнти» (default, [clients](clients.md)) and «Постачальники» (`?tab=suppliers`, [suppliers](suppliers.md)). Suppliers and clients come from KeepinCRM and are refreshed by the daily backend job `brevierp-sync`. The cards are `/crm/counterparties/clients/:customerId` and `/crm/counterparties/suppliers/:supplierId`; their back button reads «Контрагенти · Клієнти» or «Контрагенти · Постачальники» and returns to that tab. [«Рахунки на закупку»](../purchasing.md) live in «Бухгалтерія» (Director only); the old `?tab=purchases` link leads there. «Бухгалтерія → Контрагенти» (`/accounting/counterparties`, finance counterparties) is a separate page and stays in [«Бухгалтерія»](../accounting.md).

**Old addresses** keep working and redirect (query kept; `?tab=clients`, the default tab, is dropped):

| Old address                                | Opens                                                                              |
| ------------------------------------------ | ---------------------------------------------------------------------------------- |
| `/references/counterparties`               | `/crm/counterparties?tab=suppliers` (suppliers were the old default tab)           |
| `/references/counterparties?tab=clients`   | `/crm/counterparties`                                                              |
| `/references/counterparties?supplier=<id>` | the supplier card                                                                  |
| `/references/counterparties?tab=purchases` | «Бухгалтерія → Рахунки на закупку» for the Director, otherwise the clients tab     |
| `/references/counterparties/suppliers/:id` | `/crm/counterparties/suppliers/:id`; an ID that is not a number: the suppliers tab |
| `/references/supplier`                     | `/crm/counterparties?tab=suppliers`                                                |
| `/crm/clients`, `/crm/clients/new`         | `/crm/counterparties`                                                              |
| `/crm/clients/:id`                         | `/crm/counterparties/clients/:id`                                                  |

**Tabs.** The tabs are a list in `feature/src/model/counterparties-tabs.ts` (order, labels, default); their content is in `pages/counterparties/counterparties-tab-content.tsx`. Each tab content takes the tab strip as its `tabs` prop and shows it above its own header. «Контрагенти» has no «Ліди» tab: leads live only in the separate «Ліди» section.

**API.** Every call of the page and both cards goes through `@admin/counterparties/data-access`: clients in `api/customers/` and `api/base/`, the exported slices in `api/slices/` (`customers.api.ts`, `suppliers.api.ts`). Other domains read suppliers and clients only through this library (`useListSuppliersQuery`, `useListCustomersQuery`) and open a supplier through `useOpenSupplierCard` from `@admin/shared/ui`; the app wires it to `useSupplierPreview` in `apps/admin-react/src/app/slots/counterparties/supplier-card-slot.tsx`, so no other domain's `feature` imports `@admin/counterparties/feature`.

## Code structure

```text
libs/admin/counterparties/            # tags scope:admin, domain:counterparties
├── model/src/                        # customers, contacts and suppliers: entities, forms, mappers, queries, validators
├── data-access/src/                  # api/{base,customers,slices}, contracts, mappers, validators, models, cache, errors
├── ui/src/                           # components, forms, tables, dialogs, panels (supplier side panels)
└── feature/src/
    ├── counterparties.routes.tsx     # createCounterpartiesRoutes: page, cards, old addresses
    ├── model/                        # counterparties-tabs.ts (tab list), counterparty-paths.ts (URLs)
    ├── pages/counterparties/         # tabs host, ?tab=, ?supplier=, ?tab=purchases; tab content
    ├── pages/customers/              # «Клієнти» tab, client card
    ├── pages/suppliers/              # «Постачальники» tab, supplier card
    ├── components/, hooks/           # customer-card, customers, contacts, merge, changes, navigation, supplier-card, suppliers
    ├── errors/
    └── testing/                      # test render helper and API supplier rows (tests only)
apps/admin-react/src/app/router/navigation/legacy-menu-work.ts   # «Контрагенти» in «Менеджер сервісу»
apps/admin-react/src/app/router/access/page-access.ts            # old addresses on the `counterparties` page
apps/admin-react/src/app/slots/counterparties/                   # card access, SupplierCardSlot
```

## Tests

- `libs/admin/counterparties/feature/src/counterparties.routes.component.test.tsx` — every old address lands on the new one with its query, without `?tab=clients`; a non-numeric old supplier ID opens the suppliers tab.
- `libs/admin/counterparties/feature/src/pages/counterparties/counterparties-page.component.test.tsx` — tab order, `?tab=`, `?supplier=`, `?tab=purchases`.
- `libs/admin/counterparties/feature/src/model/{counterparties-tabs,counterparty-paths}.unit.test.ts` — tab list, URLs, the default tab dropped from the query, supplier IDs from a URL.
- `apps/admin-react/src/app/router/{navigation/navigation-config.unit.test.ts,access/page-access.unit.test.ts,routes/app-router.integration.test.tsx}`.

Focused runs: `npx nx test admin-counterparties-feature`, `npx nx test admin-react -- src/app/router`.
