# Admin: Відправки і Нова пошта

**Status:** implemented 2026-12-19. The requirements are in [specification 001](../../specs/admin/shipping/001-customer-shipments/README.md). The backend decisions are in the BreviERP specification SHP-001 (the Shipping module, Nova Poshta status refresh and background task «Статуси Нової пошти»). The consumed contract is the [OpenAPI snapshot](../../contracts/openapi/openapi.json) (`getCustomerAddresses`, `createDeliveryAddress`, `updateDeliveryAddress`, `setDefaultDeliveryAddress`, `deleteDeliveryAddress`, `getCustomerShipments`, `createShipment`, `updateShipment`, `deleteShipment`, `refreshShipmentStatus`, `getShippingStatus`).

Two pages of «Права доступу»: `shipments` (the client card tab «Відправки»; view, create, edit and delete by default for Admin and Manager) and `nova-poshta-settings` (`/admin/nova-poshta`, «Адміністрування → Нова пошта»; view for Admin). The Director always passes. Until the owner adds the secret `nova-poshta-api-key` the tab and the page say Nova Poshta is not connected; addresses and waybill numbers are kept anyway.

- **Client card tab «Відправки»:** «Адреси доставки» (the default first with «Основна»; «Додати адресу»; a row opens `ReferenceEditorDrawer` with kind, city, branch or address, recipient, phone, label, comment, «Зробити основною» and «Видалити») and «Відправки» (waybills, 20 per page, newest sent first; chips «Усі / В дорозі / Отримані»; columns «ТТН», «Відправлено», «Куди», «Юрособа», «Статус» in Nova Poshta's words, red for a return or a missing waybill, «Перевірено», and «Оновити статус»). «Додати ТТН» waits for the first address and starts with the default address, today and the client's only legal entity (among several the person chooses, [CP-004](https://github.com/Weretik/BreviERP/blob/master/docs/sdd/specs/counterparties/004-customer-legal-entities/README.md)); saved entities stay with the waybill. A received waybill is read-only.
- **«Нова пошта»:** problems only (no API key, the last error, the task never ran), then the plain numbers: waybills tracked and the last run.

## Structure diagram

```mermaid
flowchart LR
  App[admin-react: menu, route in RequirePageAccess, card tab right] --> Feature[shipping feature: card tab, drawers, settings page]
  Clients[counterparties feature: client card tab «Відправки»] --> Feature
  Feature --> Model[shipping model: address, shipment, forms, formats, problems]
  Feature --> DA[shipping data-access: RTK Query]
  DA --> Backend[BreviERP /api/shipping]
```

## Code structure

```text
libs/admin/shipping/
├── model/src/address.ts, shipment.ts             # address, shipment, page, query, forms, status
├── model/src/address-form.ts, shipment-form.ts   # labels, phone and waybill rules, form errors, Kyiv today
├── model/src/shipment-format.ts                  # state and filter labels, waybill and dates, problems
├── data-access/src/shipping-api.ts               # addresses, shipments, refresh, status; Ukrainian errors
├── data-access/src/addresses-api.ts, shipments-api.ts  # create (requestId), update, default, delete
├── data-access/src/shipping-response.ts          # contract → model, form → body
└── feature/src/
    ├── components/addresses/                     # «Адреси доставки» and its drawer
    ├── components/shipments/                     # CustomerShipments tab, section, table and its columns, «Оновити статус», drawer
    ├── hooks/                                    # controllers of the address and waybill drawers
    ├── pages/                                    # «Нова пошта» page and its status panel
    └── shipping.routes.tsx                       # /admin/nova-poshta
apps/admin-react/src/app/router/{navigation/legacy-menu-admin.ts,routes/admin-route-definitions.tsx}   # menu item, route
apps/admin-react/src/app/slots/counterparties/use-counterparty-card-access.ts                           # tab right `shipments`
```

## Tests

`npx nx test admin-shipping-feature`, `admin-shipping-data-access`, `admin-shipping-model`:

- `feature/src/components/shipments/customer-shipments.component.test.tsx`: addresses and rows, filter, «Додати ТТН» waits for an address, not-connected warning, create with `requestId`, controls hidden without the right.
- `feature/src/pages/nova-poshta-settings.component.test.tsx`: problems only, the last run.
- `feature/src/hooks/use-address-editor.unit.test.ts`: empty fields are not sent, a retried «Додати адресу» keeps its `requestId`, edit, «Зробити основною», delete and its error.
- `feature/src/hooks/use-shipment-editor.unit.test.ts`: a new waybill starts with the default address, a wrong number is refused, edit keeps the matching address, the client's only legal entity is taken, delete and its error.
- `data-access/src/shipping-response.unit.test.ts`, `model/src/address-form.unit.test.ts`, `model/src/shipment-form.unit.test.ts`, `model/src/shipment-format.unit.test.ts`.
- `libs/admin/counterparties/feature/src/pages/customers/customer-detail-page.component.test.tsx` and `apps/admin-react/src/app/router/navigation/navigation-config.unit.test.ts`: the tab and the menu item.
