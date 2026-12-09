# Admin: photo library «Фото»

**Menu «Медіатека» (2026-12-09, BreviERP CAT-020 R-14):** the sidebar group «Фото» became «Медіатека» (it holds photos and files) with three menu items instead of tabs: «Бібліотека фото» (`/media`, page `media`, this card; the list, the picker and the product editor ask for `kind=photo`), «Паспорти моделей» (`/media/passports`, page `model-passports`, [model passports](products/model-passports.md); the old `/media?tab=passports` redirects there) and «Файли виробничих завдань» (`/media/production-files`, page `production-files`, a Production read in [«Швейний цех»](production.md#файли-виробничих-завдань)). Each item has its own page key because the director grants them separately (the workshop head gets passports and task files, not the photo library). The page body is `pages/media-photos-content.tsx`; `pages/media-library-page.tsx` only redirects the old tab link.

**Status:** implementation exists, checked 2026-11-03. [SDD](../../specs/admin/media/001-photo-library/README.md), [consumer contract](../../specs/admin/media/001-photo-library/contracts/api-contract.md).

The sidebar group «Медіатека» (former «Фото») opens `/media` (the old `/references/media` redirects there). The left column is the folder tree with «Усі фото» and photo counts; the right side has the search row, the chips «З підпапками» / «Лише ця папка», and a grid of photo cards with selection and pages of 48. «Завантажити фото» or dropping files anywhere on the page uploads several photos into the open folder (a full-screen drop overlay names the target folder). The queue sends one file at a time; when the API's `Upload` limit (60 per minute) answers 429, it waits (the `Retry-After` seconds plus one, or 15, 30, 60 s when unreadable), shows «Завантажено N з M, чекаємо ліміт сервера…» and sends the same file again; any other error fails the file with its reason. A single upload that hits the limit shows «Забагато запитів поспіль. Зачекайте хвилину й спробуйте ще раз.» Results and errors show as toasts in the top right corner: green for success, yellow for warnings, red for errors; they hide by themselves. Grid cards load the small WebP preview (`thumbnailUrl`) and fall back to the original, and show the size in pixels when known. A photo opens in the side panel with its usages and «Редагувати» (name, alt, folder); selected photos can be moved or deleted. The folder menu creates subfolders, renames, moves and deletes empty folders. Data comes from the BreviERP Media API; folders are virtual and never change CDN URLs.

## Structure diagram

```mermaid
flowchart LR
  Menu["legacy-menu-data.ts: group Медіатека"] --> Routes["feature: media.routes.tsx"]
  Routes --> Page["feature/pages/library: media-library-page"]
  Page --> State["feature/state: folder, search, scope, page in URL"]
  Page --> Hooks["feature/hooks: folders, search, upload, move, delete, editors"]
  Page --> UI["ui: folder tree, photo grid, forms, details, dialogs"]
  Hooks --> DataAccess["data-access: RTK Query endpoints"]
  DataAccess --> Model["model: entities, tree, rules, formatting"]
  DataAccess --> API["BreviERP /api/media"]
  Products["products/data-access: product-media.api"] --> API
  ProductCard["products/feature: product-photo-picker"] --> Picker["feature/components/picker: MediaPickerDrawer"]
  Picker --> Hooks
```

## Code structure

```text
libs/admin/media/
  model/src/
    entities/{media-folder,media-file}.ts          # types and backend limits (8 levels, 15 MB, name lengths)
    mappers/media-folder-tree.ts                   # flat list → tree, counts with subfolders, paths, select options
    mappers/format-media.ts                        # size, date, dimensions
    validators/{media-folder,media-file}-validation.ts # same name, depth and upload rules as the backend
  data-access/src/
    api/media-{folders,files}.api.ts               # endpoints; media-base-api.ts adds tags
    mappers/media-{folder,file}.mapper.ts          # runtime-checked response → model
    validators/media-response.ts                   # runtime primitives
    errors/media-api-error.ts                      # 400 field message, 404/409 texts
  ui/src/
    components/folder-tree/                        # tree, row, folder menu
    components/gallery/                            # photo grid, preview with broken-image state
    forms/  details/  dialogs/  feedback/          # folder/photo forms, folder select, details, confirm, upload progress, toasts, drop overlay
  feature/src/
    media.routes.tsx                               # /media, /media/passports and the old /references/media redirect
    pages/media-library-page.tsx                   # «Бібліотека фото»; old ?tab=passports → /media/passports
    pages/media-passports-page.tsx                 # «Паспорти моделей»
    pages/media-photos-content.tsx                 # composes «Бібліотека фото»
    state/media-library-url-state.ts               # ?folder=&q=&sub=0&page=
    hooks/{library,folders,files}/                 # search, selection, toasts, tree state, editors, upload queue, file drop, move, delete
    hooks/picker/use-media-picker.ts               # picker state: own folder/search, ticks across pages, upload → ticked
    components/picker/media-picker-drawer.tsx      # «Вибрати фото» side panel for other features
    model/media-upload-summary.ts                  # upload result → toast text and tone
    model/upload-rate-limit.ts                     # 429 check and wait time for the upload queue
    components/{library,folders,files}/            # folder panel, filters, results, upload button, side panels
    dialogs/media-delete-dialogs.tsx               # photo and folder confirmations
```

**«Вибрати фото» (stage 4).** `MediaPickerDrawer` (exported from `@admin/media/feature`) is the library in a wide side panel: folder tree (a folder select on narrow screens), search, ticks kept across folders and pages, upload by button or drop into the open folder (uploaded photos are ticked at once), toasts, and «Додати (N)». Photos the caller already has show ticked and are not added twice. The product card uses it through `libs/admin/products/feature/src/components/product-editor/product-photo-picker.tsx` instead of the old dropdown and single upload. The card still reads previews of attached photos from `products/data-access/src/api/product-media.api.ts` (whole library list); its `uploadProductMedia` endpoint is no longer used by the UI.

**Where to look:** [route](../../../libs/admin/media/feature/src/media.routes.tsx), [page](../../../libs/admin/media/feature/src/pages/media-library-page.tsx), [tree](../../../libs/admin/media/model/src/mappers/media-folder-tree.ts), [API](../../../libs/admin/media/data-access/src/api/media-files.api.ts).

## Tests

- `libs/admin/media/model/src/mappers/media-folder-tree.test.ts`, `libs/admin/media/model/src/validators/media-validation.test.ts`
- `libs/admin/media/data-access/src/mappers/media-file.mapper.test.ts`
- `libs/admin/media/ui/src/components/folder-tree/media-folder-tree.component.test.tsx`
- `libs/admin/media/ui/src/components/gallery/media-file-preview.component.test.tsx` (preview → original → note)
- `libs/admin/media/feature/src/pages/media-library-page.component.test.tsx` (includes drop upload)
- `libs/admin/media/feature/src/hooks/library/use-media-toasts.unit.test.ts`
- `libs/admin/media/feature/src/components/picker/media-picker-drawer.component.test.tsx` (ticks, already added, folder + search, upload → ticked)
- `libs/admin/products/data-access/src/products.api.integration.test.ts` (product editor paging and upload)

Focused run: `npx nx run-many -t test -p admin-media-model admin-media-data-access admin-media-ui admin-media-feature`.
