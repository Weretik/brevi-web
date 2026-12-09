# Admin: Products

**Status:** routes and pages implemented, checked 2026-10-16.

`/references/products` is the «Товари» page ([spec 008](../../../specs/admin/products/008-products-page/README.md)): tabs «Швейна продукція» (one row per model) and «ЗІЗ» (`?tab=ppe`), section chips, search, a drawer for code, section, season, active, the current site link and the quote description, and bulk deletion. Site texts and SEO are not shown there; they go to the planned «Контент сайту» module. The list shows prices ([spec 012](../../../specs/admin/products/012-product-list-prices/README.md)): per model three tiers 1–9 / 10–40 / від 41 («від …» across articles), an arrow opens the articles with their prices, «Без ціни» filters, and the view panel shows materials, labour, cost and the price date. Sewing prices are published by the backend after every input change ([spec 013](../../../specs/admin/products/013-automatic-sewing-prices/README.md)): one price, no recalculation button. Each page is one server request with search, section, «Без ціни», sort and paging, prices and fabric variants ([spec 014](../../../specs/admin/products/014-product-list-server-page/README.md)); a missing price shows its reason, a priced row no status; the row has «Відкрити повну картку» beside «…». `/new/ppe` is the «Новий ЗІЗ» page (four blocks of the sheet instruction, debounced code check and price preview, a sticky «Готовність» / «Ціни в прайсі» / «Інструкція» panel; on success it opens the PPE card), `/new/sewing` is «Нова модель» (5-step wizard that saves an inactive draft after step 1, `?id=&step=`; [spec 011](../../../specs/admin/products/011-product-create-pages/README.md)), the old `/create` redirects to the list, and `/:id` and `/:id/edit` open detail and edit
pages. For a sewing model `/:id` is the «Цех» card ([spec 009](../../../specs/admin/products/009-sewing-product-card/README.md)): header, metrics and tabs «Артикули», «Комплектація», «Трудовитрати», «Ціни» (`?tab=`); A PPE product's `/:id` is the PPE card ([spec 010](../../../specs/admin/products/010-ppe-product-card/README.md)): supplier fields of the sheet tab «ЗІЗ» and the three prices. Photos ([spec 018](../../../specs/admin/products/018-product-photos/README.md)): the sewing card tab «Фото» and the PPE card section «Фото» show the main and other photos; Admin and the Director add from the library or upload, remove, move and pick the main one; the table shows the main photo, a switch «Активний» and chips «Активні»/«Вимкнені»; Photos are shown whole, never cut to a square; the quick view shows the main photo; cost and supplier price are for Admin and the Director only ([spec 019](../../../specs/admin/products/019-photos-cost-access-suppliers/README.md)). The sewing card tab «Паспорт», the chip «Без паспорта» and the name mark are in [model passports](model-passports.md) ([spec 020](../../../specs/admin/products/020-model-passports/README.md)). `products/feature` owns scenarios, local state, and loading/error/empty
handling; `products/ui` provides presentation; `products/model` provides domain
models; and `products/data-access` provides API endpoints, mappers, and
response validation. The route file lazy-loads pages; `AppRouter` imports only
`productsRoutes`.

Saved Sewing Products also expose the [fabrics and composition tables](sewing-composition.md) through a separate API boundary. Base Product saves preserve the new records; PPE pricing uses its separate versioned input workflow.

[Article pricing](sewing-pricing.md) adds explicit calculation/publication beside the selected Article. Product cards/lists display published Sewing wholesale prices through one bounded page projection, with loading/error/unpublished states and no legacy price fallback. PPE uses only its current versioned pricing endpoint.

## Structure diagram

```mermaid
flowchart LR
  Router["AppRouter"] --> Routes["productsRoutes: lazy pages"]
  Routes --> Feature["products/feature: list, detail, editor"]
  Feature --> UI["products/ui: presentation"]
  Feature --> Model["products/model: types"]
  Feature --> Data["products/data-access: API and mappers"]
```

## Code structure

```text
libs/admin/products/
├── data-access/src/
│   ├── api/
│   │   └── products.api.ts # API
│   │   └── product-overview/product-overview.api.ts # «Товари» page and card row API
│   └── mappers/
│       └── product.mapper.ts # mapper
├── feature/src/
│   ├── components/product-editor/
│   │   └── product-editor.tsx # editor
│   ├── components/sewing-card/
│   │   └── sewing-product-card.tsx # sewing model card
│   ├── components/ppe-card/
│   │   └── ppe-product-card.tsx # PPE card
│   ├── pages/
│   │   ├── product-detail/
│   │   │   └── product-detail-page.tsx # details
│   │   ├── ppe-create/
│   │   │   └── ppe-create-page.tsx # «Новий ЗІЗ»; hooks in hooks/ppe-create/, blocks in ui forms|components/ppe-create/
│   │   ├── product-create/
│   │   │   └── sewing-create-page.tsx # «Нова модель», 5-step wizard; hooks/components in */sewing-create/
│   │   └── product-list/
│   │       ├── products-page.tsx # «Товари» tabs
│   │       └── product-overview-content.tsx # one table with prices, chips, drawer
│   └── products.routes.tsx # routes
├── model/src/product-editor/
│   └── product-draft.ts # draft
└── ui/src/product-editor/core/
    └── product-base-fields.tsx # form fields
```

**Where to look:** [routes](../../../../libs/admin/products/feature/src/products.routes.tsx), [list page](../../../../libs/admin/products/feature/src/pages/product-list/products-page.tsx), [editor](../../../../libs/admin/products/feature/src/components/product-editor/product-editor.tsx), [API](../../../../libs/admin/products/data-access/src/api/base/products.api.ts), [product specifications](../../../specs/admin/products/README.md).

[PPE three-tier pricing and input approval](ppe-pricing.md) supplies current prices for enrolled PPE Products; non-enrolled Products show explicit onboarding/blocker states.

## Tests

- `libs/admin/products/model/src/`: `queries/product-overview/`, `forms/product-overview/`; `libs/admin/products/data-access/src/mappers/product-overview/`, `validators/product-overview/`
- `libs/admin/products/feature/src/`: `pages/product-list/`, `pages/product-detail/`, `components/product-editor/`, `components/sewing-card/`, `components/ppe-card/`, `hooks/product-detail/`
- `libs/admin/products/model/src/queries/sewing-card/`; `libs/admin/products/data-access/src/mappers/sewing-pricing/sewing-article-summary.mapper.unit.test.ts`
- `libs/admin/products/data-access/src/products.api.integration.test.ts`
- `libs/admin/products/model/src/`: `product-editor/`, `ordering/`, `sewing/product-fabrics.test.ts`
- `libs/admin/products/ui/src/`: `product-detail/`, `product-editor/`, `product-content/`
- `libs/admin/products/model/src/queries/ppe-card/`; `libs/admin/products/data-access/src/mappers/ppe-card/`
- «Новий ЗІЗ»: `libs/admin/products/model/src/{forms,validators,queries}/ppe-create/`; `libs/admin/products/feature/src/pages/ppe-create/`
- «Нова модель»: `libs/admin/products/model/src/{validators,queries}/sewing-create/`; `libs/admin/products/feature/src/pages/product-create/`

Focused run: `npx nx test admin-products-model -- product-overview`; `npx nx test admin-products-feature -- product-list product-detail product-editor sewing-card ppe-card`; `npx nx test admin-products-data-access -- products.api`; `npx nx test admin-products-model -- product-editor ordering product-fabrics`; `npx nx test admin-products-ui -- product-detail product-editor product-content`; `npx nx test admin-products-model -- ppe-card`.
