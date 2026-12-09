# Admin: Suppliers

**Status:** route and CRUD interface implemented; «Цех» page revision checked 2026-11-02; KeepinCRM sync and new fields added 2026-11-02 ([SDD 012](../../../specs/admin/references/012-suppliers-keepincrm/README.md)).

The «Постачальники» tab of [«Контрагенти»](README.md) (`/crm/counterparties?tab=suppliers`; the old `/references/supplier` and `/references/counterparties` redirect) shows the supplier table; a dialog creates or edits a
record, and a separate flow confirms deletion of selected rows.
`counterparties/feature` contains state and scenarios, `counterparties/ui` contains the
table, editor presentation, side panels and delete dialog, `counterparties/model` contains types
and pure form conversion, and `counterparties/data-access` contains the endpoint,
private response contract, validator, and mapper. The shared «Цех» list parts (grid, header, search, filters,
`useReferenceListFilters`) stay in `references/ui` and are imported from there. The page handles
errors and list refresh through hooks.

The «Цех» page follows the [reference list pattern](../../../standards/admin/design-system.md):
header with actions, a full-width search row, a filter row, then the table. Search
matches name, contact person, or phone (case-insensitive, trimmed); the filter row
shows «Знайдено: N із M» while search narrows the list and «Вибрано: N · Зняти вибір»
while rows are selected. «Видалити» appears next to the header actions only while rows
are selected and asks for confirmation. Filtering preserves hidden selections.
Each row has a keyboard-accessible actions button in addition to the existing
context menu and Shift+F10. Escape restores focus. The table renders HTTP(S)
supplier links safely, uses mono IDs/phones and Ukrainian pagination, and scrolls
horizontally inside the panel on narrow screens. No mock records are supplied by
the page. The current form remains a dialog. Search has its own empty result;
list failures keep the retry action instead of presenting an empty directory.
The editor presentation receives its draft, errors, save state, and callbacks
through props; only the feature hook performs mutations. The grid merges its
empty-state messages with the current Brevi theme's locale, preserving shared
translations in light and dark modes.

**KeepinCRM.** Most suppliers come from KeepinCRM (backend job daily, or the
«Оновити з KeepinCRM» button, `POST /api/counterparties/suppliers/keepin-sync`). The
table shows «Що закуповуємо», site, contact, phone, email and a status pill
(«Активний» / «Не використовується»); the name cell shows the KeepinCRM ID. Filter
chips «Активні / Не використовуються / Усі» (default «Активні») sit in the filter row,
and search also matches email and purchase categories. For a KeepinCRM supplier the
editor disables the card fields and saves only «Використовувати в проєкті» and notes
through `PUT /api/counterparties/suppliers/{id}/brevi-fields`; a manual supplier keeps
full editing. The subtitle shows the last sync time.

**«Фінанси» tab.** For those with the «Бухгалтерія» right the viewed supplier card gets the tab «Фінанси» (`CounterpartyFinance` from `@admin/accounting/feature`, see [«Бухгалтерія»](../accounting.md)); the panel then widens to 860 px. The app passes `useSupplierCardAccess` to `createCounterpartiesRoutes`.

**Supplier card from other screens.** A supplier name in materials, price import, a PPE card or under a
КП fabric opens `useSupplierPreview()` (feature): materials, price import and the PPE card call
`useOpenSupplierCard()` from `@admin/shared/ui`, which the app's `SupplierCardSlot` wires to it, and the КП
uses it through its app slot. It shows the read-only right side panel `SupplierViewPanel`
(ui, owner's variant B of 2026-11-08) with the name, «Що закуповуємо», a «Не використовується в проєкті»
mark only for an inactive supplier, contact links (call, letter, site), an optional extra section (the КП
passes «Тканини цього постачальника в КП») and notes. «Відкрити картку» goes to the
supplier card `/crm/counterparties/suppliers/<id>` (the old `?supplier=<id>` link still opens it); `canOpenCounterparties: false` (no `counterparties` access page) hides the button.

## Structure diagram

```mermaid
flowchart LR
  Route["/crm/counterparties?tab=suppliers"] --> Page["counterparties/feature: state and scenarios"]
  Page --> UI["counterparties/ui: table and side panel"]
  Page --> Model["counterparties/model: types and form conversion"]
  Page --> Hooks["hooks: actions and list refresh"]
  Page --> Editor["feature: supplier-drawer container"]
  Editor --> Hooks
  Editor --> Form["ui: SupplierEditorDrawer (props only)"]
  Hooks --> Data["data-access: suppliers.api"]
  Data --> Validator["validators: unknown → validated response"]
  Validator --> Mapper["mappers: response → Supplier"]
```

## Supplier card

A row (or «Переглянути») opens the supplier card `/crm/counterparties/suppliers/:id` ([020](../../../specs/admin/references/020-counterparty-cards/README.md)), the same page as a client card: header with «Редагувати» (the usual `SupplierDrawer` in edit mode), one period for every tab, «Огляд» (counts of fabrics, accessories, products, receipts and invoices of the period; «Що закуповуємо», notes, contacts) and the tabs «Тканини», «Фурнітура» (by supplier link or name, 20 per page), «Товари» (`GET /api/v1/products?supplierId=`), «Прихід на склад» (`GET /api/warehouse/fabric-stock/movements?supplierId=&kind=Receipt`), «Рахунки на закупку» (document dates in the period) and «Фінанси». Each tab follows its «Права доступу» page (`SupplierCardAccess`). The back button reads «Контрагенти · Постачальники». The old links `/references/counterparties?supplier=<id>` and `/references/counterparties/suppliers/:id` redirect to the card.

A supplier name elsewhere (КП, fabrics, accessories, price import, PPE card, «Рух тканини», «Рахунки на закупку» and their side panels) opens the same read-only `SupplierViewPanel` with «Відкрити картку». The app provides one opener for every page (`SupplierCardSlot` in `apps/admin-react/src/app/slots/counterparties/`, `SupplierCardProvider` and `SupplierName` in `@admin/shared/ui`).

## Code structure

```text
libs/admin/counterparties/
├── data-access/src/
│   ├── api/slices/suppliers.api.ts             # API (list, create, update, Brevi fields, delete, KeepinCRM sync)
│   ├── contracts/suppliers-response.ts         # private generated response types
│   ├── validators/suppliers-response.ts        # unknown payload validation
│   ├── mappers/suppliers.mapper.ts             # validated response to domain model
│   └── errors/supplier-error-messages.ts       # API error texts
├── model/src/
│   ├── entities/parties/supplier.ts            # model
│   ├── forms/supplier-form.ts                  # mode contract, draft conversion, KeepinCRM-owned fields
│   ├── mappers/{supplier-link,supplier-keepin-sync}.ts # HTTP(S) link normalization; sync summary, last sync time
│   ├── queries/supplier-filters.ts             # search and activity filter
│   └── validators/supplier-validation.ts
├── ui/src/
│   ├── tables/suppliers-grid.tsx               # supplier columns for the shared «Цех» grid
│   ├── components/supplier-link-cell.tsx       # safe external link presentation
│   ├── dialogs/supplier-delete-dialog.tsx
│   └── panels/                                 # SupplierEditorDrawer (props only), SupplierViewPanel, contacts, related list
└── feature/src/
    ├── model/counterparty-paths.ts             # supplierCardPath
    ├── pages/suppliers/{suppliers-page,supplier-card-page}.tsx
    ├── components/suppliers/                   # supplier-drawer (editor orchestration), supplier-preview, header
    ├── components/supplier-card/               # header, tabs, «Огляд», materials, products, receipts
    ├── hooks/supplier-card/                    # supplier by id, tab by access, materials, overview counts
    └── hooks/suppliers/                        # loading, editor, KeepinCRM sync, deletion
libs/admin/references/ui/src/                   # shared «Цех» list parts: grid, header, search, filters, useReferenceListFilters
```

**Where to look:** [routes](../../../../libs/admin/counterparties/feature/src/counterparties.routes.tsx), [page](../../../../libs/admin/counterparties/feature/src/pages/suppliers/suppliers-page.tsx), [API](../../../../libs/admin/counterparties/data-access/src/api/slices/suppliers.api.ts), [base SDD](../../../specs/admin/references/001-suppliers/README.md), [closed next-stage SDD](../../../specs/admin/references/010-suppliers-pages/README.md).

## Tests

- `libs/admin/counterparties/data-access/src/mappers/suppliers.mapper.unit.test.ts`, `validators/suppliers-response.unit.test.ts`, `api/slices/suppliers.api.integration.test.ts`
- `libs/admin/counterparties/feature/src/pages/suppliers/suppliers-page.component.test.tsx`, `supplier-card-page.component.test.tsx`
- `libs/admin/shared/ui/src/counterparties/supplier-name.component.test.tsx`, `libs/admin/counterparties/feature/src/components/suppliers/supplier-preview.component.test.tsx`
- `libs/admin/counterparties/ui/src/components/supplier-link-cell.component.test.tsx`, `panels/supplier-editor-drawer.component.test.tsx`, `panels/supplier-contact-row.unit.test.ts`
- `libs/admin/counterparties/model/src/mappers/supplier-link.unit.test.ts`
- `apps/admin-react/src/app/theme/suppliers-grid.integration.test.tsx` (real Brevi theme and shared locale)
- `apps/admin-react/src/app/router/routes/app-router.integration.test.tsx` (old supplier URL inside the shell with a native mock Response)

Focused run: `npx nx test admin-counterparties-data-access -- suppliers`; `npx nx test admin-counterparties-feature -- suppliers`; `npx nx test admin-counterparties-ui`; `npx nx test admin-counterparties-model -- supplier-link`; `npx nx test admin-react -- suppliers-grid.integration.test.tsx`.
