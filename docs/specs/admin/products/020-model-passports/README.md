# 020 — Model passports («Паспорти моделей»)

**Status:** implemented 2026-12-09 (Admin, stage 2); [final audit](code-audit/audit.md). **Backend:** BreviERP CAT-020 (`docs/sdd/specs/catalog/020-model-passports`, branch `feat/model-passports-media`, PR Weretik/BreviERP#239); contract synced with `npm run contracts:sync -- --ref feat/model-passports-media` (see [SOURCE.md](../../../../contracts/openapi/SOURCE.md)). **Client:** Admin React. **Domains:** `libs/admin/media`, `libs/admin/products`.

Every sewing model has one PDF passport (drawings, measurements, sewing instructions). The owner approved the plan on 2026-12-09: the PDFs live in the library («Фото» → tab «Паспорти моделей»), the model keeps a reference to its file, staff drop all 124 PDFs at once and the backend links them by the site article numbers in the names. The print from «Виробничі завдання» is a later Production feature (stage 3).

## Rules

- **R-01:** `/media` has two tabs, «Фото» and «Паспорти моделей», kept in `?tab=passports` (no parameter for «Фото»). The page title is «Медіатека». «Фото» shows only photos: it asks the server with `kind=photo` explicitly, and so do the photo picker and the product editor's library list.
- **R-02:** «Паспорти моделей» lists the library PDFs (`kind=document`), newest first, 50 per page, with name, pages, size and date, and a search by name (`?q=`). Empty, loading and error («Повторити») states as on every list.
- **R-03:** A row opens the side panel: the PDF itself (read through `GET /api/media/files/{id}/content` with the session, shown in the browser's PDF viewer), «Завантажити» (save the file), name, pages, size, date and the model that uses it («Паспорти моделей» usage). «Видалити» asks first; the server refuses to delete a passport in use and names the model, and the message is shown.
- **R-04:** «Завантажити паспорти» (button or a drop of files anywhere on the tab) uploads PDFs one after another without a folder (the server puts them into «Паспорти моделей»). A file that is not a PDF, is empty or is over 20 MB is not sent and is reported. While an upload runs the button is disabled and a new drop is refused with a notice.
- **R-05:** After the upload the Admin sends the uploaded files to auto-link (`replaceExisting: false`, at most 200 per request, so more files go in several requests) and opens the side panel «Результат завантаження»: counts «Прив’язано», «Вже були прив’язані», «Не прив’язано», the files that did not upload with the reason, and every not linked file with its reason in plain Ukrainian: `noArticleNumbers` «У назві немає артикулів», `articlesNotFound` «Артикули не знайдено в жодній моделі», `articlesOfDifferentModels` «Артикули з різних моделей», `modelHasOtherPassport` «У моделі вже є інший паспорт», `notADocument` «Файл не PDF», `fileNotFound` «Файл не знайдено»; an unknown code shows «Не вдалося прив’язати». A found model is named next to its file.
- **R-06:** A not linked file can be linked by hand: a model picker (search of sewing models by ID or name, the found model preselected) and «Прив’язати» send `PUT /api/v1/products/{id}/passport`; the row then says «Прив’язано до …». The same link is in the side panel of a library PDF («Прив’язати до моделі»). Linking a model that has another passport replaces it.
- **R-07:** The sewing card gets the tab «Паспорт» after «Фото» (`?tab=passport`). It shows the passport's name and pages with «Переглянути» (the PDF inside the tab) and «Завантажити»; without one, «Паспорта ще немає» and «Завантажити паспорт». «Замінити файл» uploads a new PDF and attaches it; «Видалити» asks first and removes only the link (the PDF stays in the library). When the library file is gone (`missing`), a warning says so and offers «Замінити файл» and «Видалити».
- **R-08:** «Товари», tab «Швейна продукція», has the chip «Без паспорта N» after «Без ціни» (shown when N > 0); it filters with `withoutPassport=true`, combines with the other chips, and a second click turns it off. A model without a passport carries a small «Без паспорта» mark in its name cell; a model with one carries nothing (problems-only rule).
- **R-09 («Права доступу»):** no new page key. The library tab is part of `media`: «Завантажити паспорти» needs `media` create, «Видалити» `media` delete. Auto-link and the manual link need `products` edit (`can('edit', 'products')`); with upload but without it the files are uploaded and the report says they were not linked. The card tab is part of `products`: «Завантажити паспорт»/«Замінити файл» need `products` edit and `media` create, «Видалити» needs `products` delete. Viewing the PDF needs `media` view on the server; without it the viewer shows «Немає доступу до файлу». Defaults come from the backend (`products`: Admin, Manager, Accountant view; `media`: Admin, Manager, Seo view and upload). A role made on «Права доступу» gets exactly what it is given.

## Scenarios

- **SC-01 (R-01):** Given the library, when staff open «Паспорти моделей», then the URL has `?tab=passports` and the list asks for `kind=document`; on «Фото» the request has `kind=photo`.
- **SC-02 (R-02, R-03):** Given PDFs in the library, when staff search and open one, then the side panel shows the PDF, its pages and the model using it, and «Видалити» of a used one shows the server's message.
- **SC-03 (R-04, R-05):** Given 3 dropped files (2 PDFs, 1 JPG), when the upload ends, then 2 PDFs are uploaded one by one, auto-link is called once with their ids and names, and the report shows the counts, the JPG as not uploaded, and the not linked PDF with «Артикули не знайдено в жодній моделі».
- **SC-04 (R-06):** Given a not linked file in the report, when staff pick a model and press «Прив’язати», then one `PUT …/passport` with the file id is sent and the row shows the model.
- **SC-05 (R-07):** Given a sewing model without a passport, when staff upload a PDF in «Паспорт», then it is uploaded and attached and the tab shows its name and pages; «Видалити» after the confirmation sends one DELETE; a missing file shows the warning.
- **SC-06 (R-08):** Given «Товари», when staff press «Без паспорта 3», then the list asks with `withoutPassport=true`; rows without a passport carry the mark.
- **SC-07 (R-09):** Given a user without `products` edit, then the card tab has no upload, replace or delete and the library hides the manual link.

## Decisions

- **D-01 Viewer:** the PDF bytes come from `getMediaFileContent` as a blob (`apiRequest` with `parseAs: 'blob'`, session cookie) and show in an `<iframe>` of an object URL, like the КП preview. No pdf.js now: the browser's viewer covers viewing and printing, and stage 3 (print from production) decides on pdf.js. The object URL is revoked when the viewer closes.
- **D-02 Where the code lives:** Catalog passport endpoints (get, attach, remove, auto-link) live in `products/data-access`; the library tab in `media/feature` calls them through `@admin/products/data-access` (a feature may use another domain's data-access, as references does). The viewer (`MediaDocumentViewer`) is exported by `media/feature` and reused by the product card.
- **D-03 Report as a side panel:** the result after the upload is a side panel (`ReferenceEditorDrawer`, read-only), not a centered dialog: «Цех» keeps dialogs for confirmations, and the panel holds a form (the model picker) per row.
- **D-04 Upload queue:** the existing sequential queue (`useMediaUploadQueue`) gets the file check as a parameter (photo or PDF), so photos keep their 15 MB JPEG/PNG/WebP rule and passports get the 20 MB PDF rule.
- **D-05 Linked model in the list:** the list response has no usages, so the list shows no model column; the model is shown in the side panel (usages) and in the report. The «Товари» chip answers «which models have none».

## Design

**Contract:** `searchMediaFiles` (`kind`), `uploadMediaFile`, `getMediaFileContent`, `deleteMediaFile`, `getMediaFile` (usages); `getSewingPassport`, `attachSewingPassport`, `removeSewingPassport`, `autoLinkSewingPassports`; `getProductOverview` (`withoutPassport`, `hasPassport`). Generated types in `@admin/shared/contracts`; responses are runtime-checked and mapped in `data-access`; `status`/`reason`/`kind` strings are narrowed to model unions in the mappers.

**Idempotency and locks ([rules](../../../../standards/shared/idempotency-rules.md)):** no operation takes a `requestId` (backend CAT-020: attach and remove set a target value, auto-link is idempotent by state, upload creates a file like photos). Every control has a pending lock: the upload button and drop while the queue or auto-link runs; «Прив’язати» per row and in the panel while its PUT runs; the card buttons while upload, attach or remove runs; «Видалити» in the confirmation while deleting. RTK Query does not retry mutations.

**Non-functional:** 124 PDFs of 1–3 MB, one bulk drop; sequential upload keeps the API's `Upload` limit and memory low; list pages of 50; system default targets otherwise (the quality targets live in BreviERP `docs/sdd/architecture/overview/quality-targets.md`). No personal data is logged. E2E: ➖ the main path needs the CDN and real PDFs; covered by component tests.

### File map

| Path                                                                                                                              | Responsibility                                                                 | State        |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------ |
| `media/model/src/entities/media-file.ts`                                                                                          | `MediaFileKind`, `kind`, `pageCount`, `contentUrl`, PDF limits                 | changed      |
| `media/model/src/validators/media-file-validation.ts`                                                                             | `validateMediaDocumentUpload` (PDF, 20 MB)                                     | changed      |
| `media/data-access/src/api/media-files.api.ts`                                                                                    | `kind` query parameter                                                         | changed      |
| `media/data-access/src/api/media-file-content.ts`                                                                                 | `fetchMediaFileContent` blob                                                   | new          |
| `media/data-access/src/mappers/media-file.mapper.ts`                                                                              | `kind`, `pageCount`, `contentUrl`                                              | changed      |
| `media/ui/src/tables/media-document-table.tsx`                                                                                    | PDF list (Data Grid)                                                           | new          |
| `media/ui/src/details/media-document-details.tsx`                                                                                 | name, pages, size, date, usages of a PDF                                       | new          |
| `media/feature/src/pages/media-library-page.tsx`, `media-photos-content.tsx`                                                      | tabs; the «Фото» body moved out of the page                                    | changed, new |
| `media/feature/src/state/media-library-tab.ts`                                                                                    | `?tab=`                                                                        | new          |
| `media/feature/src/components/passports/*`                                                                                        | tab body, upload button, side panel, viewer                                    | new          |
| `media/feature/src/components/passport-link/*`                                                                                    | report panel, unmatched row, model picker                                      | new          |
| `media/feature/src/hooks/passports/*`                                                                                             | list, bulk upload and auto-link, manual link, document content, tab controller | new          |
| `products/model/src/entities/sewing-passport/*`                                                                                   | passport, link report, reason texts                                            | new          |
| `products/data-access/src/{api,contracts,validators,mappers}/sewing-passport/*`                                                   | four endpoints, DTO aliases, checks, mapping                                   | new          |
| `products/data-access/src/mappers/product-overview/*`, `validators/product-overview/*`                                            | `withoutPassport`, `hasPassport`                                               | changed      |
| `products/feature/src/components/sewing-passport/*`, `hooks/sewing-passport/*`                                                    | card tab «Паспорт» and its controller                                          | new          |
| `products/feature/src/hooks/sewing-card/use-sewing-card-tab.ts`                                                                   | tab `passport`                                                                 | changed      |
| `products/feature/src/hooks/product-overview/use-product-overview.ts`                                                             | `withoutPassport` filter                                                       | changed      |
| `products/ui/src/components/product-overview/product-overview-section-chips.tsx`, `tables/product-overview/product-name-cell.tsx` | chip, «Без паспорта» mark                                                      | changed, new |

## Tasks

- **TS-01** Contract sync and media model/data-access (`kind`, PDF validation, content blob). Tests first: `media-file.mapper.test.ts`, `media-validation.test.ts`.
- **TS-02** Products model/data-access: passport endpoints, report mapping, overview fields. Tests first: `sewing-passport.mapper.unit.test.ts`, `product-overview.mapper.unit.test.ts`.
- **TS-03** Library tabs and «Паспорти моделей» list, side panel, viewer, delete. Tests first: `media-library-page.component.test.tsx` (tabs, kind), `media-passports-content.component.test.tsx`.
- **TS-04** Bulk upload, auto-link, report, manual link. Tests first: `media-passports-content.component.test.tsx` (SC-03, SC-04).
- **TS-05** Card tab «Паспорт». Tests first: `sewing-passport-tab.component.test.tsx`.
- **TS-06** «Без паспорта» chip and mark. Tests first: `products-page.component.test.tsx`.
- **TS-07** Docs: feature cards (media, products), feature map, spec index.

See [traceability](traceability.md).
