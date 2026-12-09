# Admin: model passports «Паспорти моделей»

**Status:** implemented 2026-12-09. [SDD 020](../../../specs/admin/products/020-model-passports/README.md), backend BreviERP CAT-020.

Every sewing model has one PDF passport (drawings, measurements, sewing instructions). The PDFs live in the library: the menu item «Медіатека → Паспорти моделей» (`/media/passports`, its own page since 2026-12-09; the old `/media?tab=passports` redirects there) lists them (`kind=document`, search, 50 per page); «Бібліотека фото» (`/media`) keeps the photos (`kind=photo`). A row opens the side panel with the PDF in the browser's viewer (bytes from `GET /api/media/files/{id}/content` with the session, shown from an object URL), «Завантажити PDF», pages, size, date and the model using it; «Видалити» asks first and the server refuses a used passport. «Завантажити паспорти» or a drop of many PDFs uploads them one by one without a folder (the server puts them into «Паспорти моделей»), then auto-links them by the site article numbers in their names (at most 200 per request) and opens «Результат завантаження»: counts, files that did not upload, files that replaced a passport of the same name («Замінено»: the server kept its id and link, so auto-link reports them as already linked), not linked files with the reason in plain Ukrainian and a model picker to link by hand (`PUT …/passport`), and linked files with their model to check. links a PDF to a model the same way. The pencil of a row links a PDF to a model the same way. A drop larger than the API's `Upload` limit (60 per minute) does not fail: the queue waits for the window and shows «Завантажено N з M, чекаємо ліміт сервера…», then goes on with the same file.

The sewing card has the tab «Паспорт» after «Фото» (`?tab=passport`): name and pages, «Переглянути» (the PDF in the tab), «Завантажити паспорт» or «Замінити файл» (upload, then attach), «Видалити» (removes the link only, after a confirmation), and a warning when the library file is gone. «Товари», tab «Швейна продукція», has the chip «Без паспорта N» (`withoutPassport=true`) and a small «Без паспорта» mark in the name cell of a model without one.

**Access («Права доступу»):** the menu item and route are page `model-passports` (view only: see and open passports; defaults Admin, Manager, Seo and «Начальник цеху», so a task can print «з паспортом»; BreviERP CAT-020 R-15, R-16). Writes stay on other pages, as the server checks them: upload is `media` create, delete `media` delete (`can('create' | 'delete', 'media')`), every link (auto and manual) needs `products` edit. A separate key because the director grants passports without the photo library. The card tab is page `products` (upload/replace: `products` edit + `media` create, removal: `products` delete; defaults Admin and Manager, Accountant view). Reading the PDF needs `media` or `model-passports` view on the server; without it the viewer says «Немає доступу до файлу».

## Structure diagram

```mermaid
flowchart LR
  MediaPage["media/feature pages: media-library-page (/media, old ?tab redirect)"] --> Photos["media-photos-content («Бібліотека фото»)"]
  PassportsPage["pages: media-passports-page (/media/passports)"] --> Passports["components/passports: list, side panel, viewer"]
  Passports --> Hooks["hooks/passports: list, bulk upload + auto-link, panel, manual link, model options"]
  Passports --> Report["components/passport-link: report, unmatched row, model picker"]
  Hooks --> MediaData["media/data-access: search kind, upload, content blob"]
  Hooks --> ProductData["products/data-access: sewing-passport.api, overview"]
  Card["products/feature: sewing-passport tab"] --> Viewer["media/feature: MediaDocumentViewer"]
  Card --> ProductData
  Card --> MediaData
  List["products «Товари»: chip and mark"] --> ProductData
  ProductData --> API["BreviERP /api/v1/products/{id}/passport, /passports/auto-link"]
  MediaData --> MediaAPI["BreviERP /api/media/files (kind), /{id}/content"]
```

## Code structure

```text
libs/admin/media/
  model/src/entities/media-file.ts                 # MediaFileKind, pageCount, contentUrl, PDF limits
  model/src/validators/media-file-validation.ts    # validateMediaDocumentUpload (PDF, 20 MB)
  data-access/src/api/media-files.api.ts           # kind query parameter
  data-access/src/api/media-file-content.ts        # fetchMediaFileContent (blob)
  ui/src/tables/media-document-table.tsx, media-document-actions-column.tsx  # PDF list with «Дії»
  ui/src/details/media-document-details.tsx, media-document-frame.tsx        # facts and model; iframe viewer
  feature/src/pages/media-passports-page.tsx       # /media/passports (page model-passports)
  feature/src/pages/media-library-page.tsx         # /media «Бібліотека фото»; old ?tab=passports → /media/passports
  feature/src/state/media-library-tab.ts           # the old-tab redirect target
  feature/src/components/passports/                # tab body, side panel, MediaDocumentViewer
  feature/src/components/passport-link/            # report panel, counts, unmatched row, model picker
  feature/src/hooks/passports/                     # page controller, list, bulk upload, panel, manual link, model options
  feature/src/hooks/files/use-media-document-content.ts  # blob → object URL, download
  feature/src/model/passport-link-batches.ts       # batches of 200, merged report
  feature/src/model/upload-rate-limit.ts           # 429 check and wait time; the queue in hooks/files retries the file
libs/admin/products/
  model/src/entities/sewing-passport/              # SewingPassport, link report, reason texts
  data-access/src/{api,contracts,validators,mappers}/sewing-passport/  # four endpoints
  data-access/src/mappers/product-overview/        # withoutPassport, hasPassport
  feature/src/components/sewing-passport/          # tab «Паспорт», card, file button
  feature/src/hooks/sewing-passport/use-sewing-passport.ts
  ui/src/tables/product-overview/product-name-cell.tsx  # «Без паспорта» mark
  ui/src/components/product-overview/product-overview-section-chips.tsx  # chip «Без паспорта»
```

## Tests

- `libs/admin/media/feature/src/components/passports/media-passports-content.component.test.tsx` — own page, `kind`, view-only rights (no upload or delete without `media`), panel with the PDF, row link, bulk upload with auto-link and report, wait for the upload limit (429), other errors, «Замінено», manual link, no right to link.
- `libs/admin/media/feature/src/pages/media-library-page.component.test.tsx` — the old `?tab=passports` link goes to `/media/passports`.
- `libs/admin/media/feature/src/model/upload-rate-limit.unit.test.ts`; `libs/admin/shared/api-client/src/errors/api-error.unit.test.ts` and `client/api-client.integration.test.ts` — 429 with `Retry-After`.
- `libs/admin/media/feature/src/hooks/files/use-media-document-content.unit.test.ts`, `model/passport-link-batches.unit.test.ts`
- `libs/admin/media/ui/src/tables/media-document-table.component.test.tsx`
- `libs/admin/media/data-access/src/mappers/media-file.mapper.test.ts`, `libs/admin/media/model/src/validators/media-validation.test.ts`
- `libs/admin/products/feature/src/components/sewing-passport/sewing-passport-tab.component.test.tsx` — upload and attach, not a PDF, view and remove, missing file, view-only rights.
- `libs/admin/products/feature/src/pages/product-list/products-page.component.test.tsx` — chip and mark; `sewing-product-card.component.test.tsx` — tab order.
- `libs/admin/products/data-access/src/mappers/sewing-passport/sewing-passport.mapper.unit.test.ts`, `mappers/product-overview/product-overview.mapper.unit.test.ts`; `libs/admin/products/model/src/entities/sewing-passport/passport-link-report.unit.test.ts`

Focused run: `npx nx test admin-media-feature`, `npx nx test admin-media-ui -- media-document`, `npx nx test admin-media-data-access`, `npx nx test admin-media-model`, `npx nx test admin-products-feature -- sewing-passport products-page sewing-product-card`, `npx nx test admin-products-data-access -- sewing-passport product-overview`, `npx nx test admin-products-model -- passport-link`.
