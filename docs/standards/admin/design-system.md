# Admin design system «Цех»

This is the visual standard for Brevi Admin (`apps/admin-react`). The product owner chose it on 2026-10-31 from the [concept canvas](https://claude.ai/artifact/TngCUEwEgSToLaXK3oaaSJ) (concept 2 «Цех»). Every **new** Admin feature follows this page. Existing pages are not restyled without a separate request; they only receive what the theme gives them automatically. Language, states, and accessibility are in the [Admin UI rules](admin-ui.md); folders are in the [code organization rules](admin-code-organization.md). The public site has its own standard, [«Строчка»](../site/design-system.md).

The character is a **work console for the office and the sewing shop**: light graphite grounds, white surfaces with thin borders, an always-dark sidebar, dense data, numbers in a monospace face, and Brevi orange as the only accent. No decoration: every element shows data or starts an action.

## Where the tokens live

All tokens are code; this page describes them, the code is the source of truth.

| File                                                                     | Owns                                                                      |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `apps/admin-react/src/app/theme/palette.ts`                              | `breviBrand`, light and dark palettes, including `palette.navigation`     |
| `apps/admin-react/src/app/theme/typography.ts`                           | IBM Plex Sans, `monoFontFamily`, the type scale                           |
| `apps/admin-react/src/app/theme/motion.ts`                               | Durations and easing; mapped onto `theme.transitions` in `brevi-theme.ts` |
| `apps/admin-react/src/app/theme/components.ts`                           | MUI component overrides (radii, borders, states, reduced motion)          |
| `apps/admin-react/src/app/theme/brevi-theme.ts`                          | Assembles the theme, `shape.borderRadius: 8`, Ukrainian locales           |
| `libs/admin/core/shell/src/navigation/menu/routes/navigation-palette.ts` | The `NavigationPalette` type and its MUI palette augmentation             |
| `apps/admin-react/index.html`                                            | Font loading (Google Fonts, Cyrillic) and `noindex`                       |

Feature code uses theme paths (`primary.main`, `primary.dark`, `text.secondary`, `divider`, `background.paper`, `success.light`, `theme.transitions.create(...)`) and never hex values, font stacks, or durations. A new token goes into the theme first and onto this page second.

## Color

Brand: **orange `#FD9600`** and **graphite**. Orange is a fill, never body text.

| Role                                       | Theme path             | Light     | Dark      |
| ------------------------------------------ | ---------------------- | --------- | --------- |
| Page ground                                | `background.default`   | `#EEEEEB` | `#09090B` |
| Surface (cards, tables, menus, dialogs)    | `background.paper`     | `#FFFFFF` | `#17171B` |
| Text                                       | `text.primary`         | `#1F1F1F` | `#F0F0F0` |
| Secondary text, column titles              | `text.secondary`       | `#5F5F5A` | `#A6A6AE` |
| Borders, row lines                         | `divider`              | `#E3E3DF` | `#26262C` |
| Hover row, quiet panel                     | `action.hover`         | `#F4F4F1` | `#1F1F24` |
| Accent fill (primary button, active item)  | `primary.main`         | `#FD9600` | `#FD9600` |
| Text and icons on the accent fill          | `primary.contrastText` | `#1D1D1D` | `#1D1D1D` |
| Accent soft surface (selected, highlights) | `primary.light`        | `#FFF3E0` | `#2B2113` |
| Orange text and links                      | `primary.dark`         | `#9A5A00` | `#FFB547` |
| Inverse surface (tooltips, selected chip)  | `secondary.main`       | `#1F1F1F` | `#F0F0F0` |

Sidebar (`palette.navigation`, the same in both themes except the surface):

| Role                       | Key                | Light     | Dark      |
| -------------------------- | ------------------ | --------- | --------- |
| Surface                    | `background`       | `#1E1E1E` | `#0F0F12` |
| Text                       | `text`             | `#F0F0F0` | `#F0F0F0` |
| Section headings, inactive | `textMuted`        | `#B5B5AE` | `#B5B5AE` |
| Hover                      | `hover`            | `#2A2A28` | `#1C1C21` |
| Lines                      | `divider`          | `#2E2E2C` | `#202024` |
| Active item                | `activeBackground` | `#FD9600` | `#FD9600` |
| Text on the active item    | `activeText`       | `#1D1D1D` | `#1D1D1D` |

Statuses use `success`, `warning`, `error`, and `info`: `.main` is the text and icon color, `.light` is the soft pill or alert background.

| Status    | Light `.main` / `.light` | Dark `.main` / `.light` | Example meaning                 |
| --------- | ------------------------ | ----------------------- | ------------------------------- |
| `success` | `#1F7A3A` / `#E5F3E8`    | `#6CD08A` / `#132619`   | Погоджено, Оплачено, Готово     |
| `warning` | `#8A5A00` / `#FFF0D1`    | `#FFC864` / `#2A2110`   | Чекає відповіді, мало на складі |
| `error`   | `#B42318` / `#FDE9E7`    | `#FF8A80` / `#2E1513`   | Відмова, прострочено            |
| `info`    | `#175CD3` / `#E6EEFC`    | `#8DB4FF` / `#141F33`   | Надіслано, у роботі             |

Chart series (`palette.chart`, used as `chart.first` … `chart.other`), a fixed order checked for color blindness on the card surface; a person keeps one color in every month and filter, and `other` is for the rest:

| Theme | `first`   | `second`  | `third`   | `fourth`  | `other`   |
| ----- | --------- | --------- | --------- | --------- | --------- |
| Light | `#FD9600` | `#2F6DB5` | `#1BAF7A` | `#4A3AA7` | `#8C8C86` |
| Dark  | `#C98500` | `#3987E5` | `#199E70` | `#9085E9` | `#7C7C85` |

Rules:

- A chart has a legend, a tooltip and the same figures in text or a table beside it; example: «Продажі за місяць» on «Робочий стіл».
- `#FD9600` on white is about 2:1, so orange text always uses `primary.dark`. Text on an orange fill is graphite (`primary.contrastText`), never white.
- One orange action per area. Orange marks the main action, the active menu item, progress bars, and one highlighted value; it is not decoration.
- Status colors mark state only. A status always has a text label, never color alone.
- In this palette `primary.light` and `primary.dark` are roles (soft surface and orange text), not shades. In the dark theme `primary.dark` is lighter than `main`.

## Typography

[IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans) (400–700) for the interface and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) (400–600) for data, both with Cyrillic, loaded in `apps/admin-react/index.html`.

| Use                                     | Variant               | Size / weight                              |
| --------------------------------------- | --------------------- | ------------------------------------------ |
| Page title (one per page)               | `h1`                  | 28 px / 700 (dense pages: 22 px with `h4`) |
| Section in a page                       | `h5`                  | 18 px / 700                                |
| Card title                              | `h6`                  | 13 px / 700, uppercase, 0.06em tracking    |
| Body                                    | `body1`               | 14 px / 400                                |
| Table cells, secondary lines            | `body2`               | 13 px / 400                                |
| Buttons, menu items                     | `button`, `subtitle2` | 14 px / 700 and 13 px / 600, sentence case |
| Column titles, metric labels, overlines | `overline`            | 11 px / 600, uppercase                     |
| Metadata                                | `caption`             | 12 px                                      |

Document numbers (`КП-1048`, `ЗМ-311`), sums, quantities, percentages, and dates use the mono face through the CSS variable `var(--admin-font-mono)` (set from `monoFontFamily` in `MuiCssBaseline`) with `fontVariantNumeric: 'tabular-nums'`, and numbers are right-aligned in tables. Buttons are never uppercase.

## Shape, spacing, and density

- 8 px grid. Page padding: 16 px on phones, 24 px on tablets, 28 px on desktop; gap between cards 16 px.
- Radii: 6 px for controls (buttons, inputs, icon buttons, chips, menu items), 8 px for cards, papers, tables, and menus, 10 px for dialogs, 999 px only for status pills.
- Elevation is a 1 px `divider` border. Shadows only on floating layers: menus, the sidebar flyout, dialogs.
- Density is high: table rows 40–44 px, card padding 16 px, controls 40 px high (32 px small). Minimum touch target 40 px.

## Motion

| Token        | Value                            | Used for                                    |
| ------------ | -------------------------------- | ------------------------------------------- |
| `fast`       | 150 ms                           | Hover, press, color changes                 |
| `base`       | 250 ms                           | Menus, tooltips, entering elements          |
| `slow`       | 350 ms                           | Sidebar width, theme switch, layout changes |
| `easing.out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Default                                     |

- Animate only `opacity`, `transform`, colors, and, for the sidebar, `width` and `margin-left`.
- Press feedback: buttons scale to 0.98, icon buttons to 0.94 (theme overrides).
- `prefers-reduced-motion: reduce` turns animation off globally (`MuiCssBaseline`). Do not bypass it.

## Shell

Implemented in `libs/admin/core/shell`; pages render inside its `Outlet` and never draw their own header or menu.

- **Sidebar (desktop `lg` and up):** permanent, always graphite (`palette.navigation`). Width 272 px expanded, 80 px collapsed. Order: logo (full wordmark `brevi-logo-light.png` when expanded; only the round «b» mark `brevi-mark-light.png`, without the «brevi» text, when collapsed; the same mark is the favicon), the «Робочий стіл» tile (`/`: icon on orange, name, a second line with what waits today, e.g. «Сьогодні · 3 завдання горять», then a line under it), section headings «Робота» and «Дані», groups with an icon, label, and chevron, then «Згорнути меню» at the bottom.
- **Groups:** a 42 px row; clicking expands the item list under a thin line. The group that contains the current page opens by itself. Items are 36 px with a dot; the current item is filled orange with graphite text and has `aria-current="page"`. Items without a ready page stay visible, muted, with «Ще не доступно», and are not links.
- **Collapsed sidebar:** only icons stay; labels fade out. Hovering, clicking, or pressing Enter on a group icon opens a flyout to the right with the group name and its items; Tab moves into the links, Escape or clicking away closes it. «Робочий стіл» (with its second line) and the toggle show a tooltip. The group with the current page is highlighted with an orange icon. The choice is remembered in the browser (`brevi-admin:navigation-collapsed`).
- **Phones and tablets:** the menu button in the top bar opens the same sidebar as a temporary drawer; it never collapses. Choosing a page closes it and returns focus to the menu button.
- **Top bar:** sticky, 64 px, translucent `background.default` with blur and a bottom border. Left: menu button (below `lg`) and breadcrumbs «Група › Сторінка» from the navigation. The group opens a menu of its pages the user may see; the page is a link on pages inside it (a card, a new record) and carries `aria-current="location"` on the page itself; on phones only the page. Pages do not draw their own breadcrumbs. Right, in this order: the search field (260–340 px with `Ctrl K`; an icon button below `md`), notifications, the theme menu, and the profile avatar. Icon buttons are outlined 40 px; the profile button is the person's 36 px `UserAvatar`.
- **Theme:** light by default; «Світла», «Темна», «Системна» in the theme menu; the choice is stored under `theme` (compatible with the old Angular Admin).
- **Top bar actions without a backend yet:** search opens a short note «Пошук скоро з'явиться», notifications show «Нових сповіщень немає», When a backend appears, replace the note with the real feature in the same place: search results in the popover, an orange dot on notifications for unread items.
- **Profile menu and avatars:** the menu shows photo, name, email and role, then «Мій кабінет» and «Вийти» (`useAdminShellLogout`; hidden when the app gives no logout). A person without a photo gets `UserAvatar` from `@admin/shared/ui`: the first letter of the name in white on one of eight fixed colours chosen from the name, so the same person always has the same colour. Use it wherever staff are listed.
- **Login page «Brevi Office»:** from `md` a dark left panel on the navigation palette (light logo, mono label `OFFICE.BREVI.COM.UA`, title, three features, contact); on phones only the dark logo above the form. The form card: «Вхід у Brevi Office», email, password with show/hide and a Caps Lock hint, help on lost access, links to privacy and terms.

## Page patterns

Use these for new pages. Prefer MUI components and the theme overrides; do not restyle them locally.

- **Page header:** one `h1` (or `h4` with `component="h1"` on dense pages), a `body2` secondary line (count, update time), and actions on the right: secondary actions `outlined`, one `contained` primary action (orange, graphite text) with a text label.
- **Metric strip:** one bordered paper split into 4–6 equal cells by vertical `divider` lines. Each cell: `overline` label, a 22 px mono value, and an optional short colored note (`success.main` for growth, `error.main` for attention). It wraps to 3 and then 2 columns.
- **Data card:** `Card` (outlined, 8 px) with a header row: `h6` title on the left, filter chips or a `primary.dark` text link on the right. Tables sit inside it and scroll horizontally inside the card.
- **Filter chips:** 28 px chips, 6 px radius; the selected chip is the inverse surface (`secondary.main`). Counts go into the label («Чекають 8»).
- **Tables:** MUI X Data Grid with the theme override: uppercase 11 px column titles in `text.secondary`, `divider` row lines, `action.hover` on hover, orange focus outline. Document numbers and numbers in mono; numbers right-aligned; statuses as pills.
- **Table height:** the page and the table scroll separately (double scroll is intended, the client asked for it). A Data Grid has its own standard height `var(--admin-table-height)` (defined in the admin theme: `clamp(420px, calc(100dvh - 160px), 820px)`, so it fits a laptop screen below the top bar and does not grow too tall on a large monitor) and scrolls its rows inside; the page scrolls around it. Set the height on the grid or its wrapper; do not use `autoHeight`. Pagination (10/25/50/100 rows) stays. Horizontal scroll inside the table card stays allowed on narrow screens.
- **Reference list pattern:** every reference or list page (suppliers, fabrics, accessories, and new ones) stacks, top to bottom:
  1. **Header:** overline, `h1`, `body2` line; on the right, actions. «Видалити» (`outlined` `error`, with the selected count) appears there only while rows are selected and always asks for confirmation; then secondary actions; then the one `contained` add action last.
  2. **Tabs** (optional), when one page holds several related lists («Тканини / Фурнітура»); the tab is kept in `?tab=`.
  3. **Search row:** its own full-width 48 px field on `background.paper`, never inside the filter row. Placeholder says what it searches («Знайти тканину за кодом, назвою…»), «/» focuses it, Escape and the clear button empty it.
  4. **Filter row:** 32 px pill chips with counts («Активні 84»), the selected one inverse; extra filters (for example a supplier chip with a menu) after a thin divider. On the right, a status line: «Вибрано: N · Зняти вибір» while rows are selected, otherwise «Знайдено: N із M» while search or filters narrow the list, otherwise nothing.
  5. **Table** in an outlined paper, with the standard table height (see «Table height»).
  6. **Side panel for a row:** «Додати…», a row click (view) and «Редагувати» open the same side panel `ReferenceEditorDrawer` (`libs/admin/references/ui/src/components/reference-editor/`): it slides in from the right edge, is full width on a phone, has a header with the title and a short line, the form in the middle, and «Скасувати» / «Зберегти» (or «Закрити» / «Редагувати» when viewing) at the bottom. A record that is never edited in Brevi (a deal from KeepinCRM) uses the same panel without the editor props: no form, only «Закрити». A save never closes the panel, on any page: the data refreshes at once, a short success notice appears above the footer (`notice` from `useSavedNotice`, hidden after 6 s), «Скасувати» becomes «Закрити», and only the person closes it. A second press must never add a second record: after «Додати» a record panel edits the record it has just created (its id and version come from the server's answer), a journal form (work, fabric, payment, shipment) empties for the next entry with a new `requestId`, and an action that cannot be repeated (send a letter, save a calculation) stays disabled until something changes. The panel closes by itself only when its record is gone (deleted, merged, given to someone who alone may see it) or when it is a picker that puts a choice into the form under it. The React key of the panel does not depend on saved values (name, revision), or a save would reopen it. Do not use a centered dialog or a separate page for adding a row; every tab of one page («Постачальники» and «Клієнти» in «Контрагенти») adds the same way. A centered dialog is only for a confirmation («Видалити?»). A row may still open a full card page when it has much more than a form (a client, a product, a production task). A page that already shows the record draws its forms in place: wrap that part in `InlineEditors` (`reference-editor/inline/`), and every `ReferenceEditorDrawer` in it becomes a block of the page; ask before unsaved changes are lost. Do not stack side panels: a row that opens a panel, which opens another, which opens a form, is a page.

  There is no «Оновити» button (lists refresh after every save) and no «Усього» counter (counts live on the chips). Shared components: `libs/admin/references/ui/src/components/reference-list-controls/` and `reference-list/`.

- **Full create page:** a product (or another object with much more than a short form) is created on its own page, not in the side panel. The page follows the client's instruction for that object: blocks or wizard steps in the order of the instruction, required fields marked, a sticky right column (below the form under `lg`) with a readiness checklist that ticks itself, a live preview of the result (for example the three prices) and a collapsible «Інструкція». The primary action is enabled only when the required fields are valid. A long object is a wizard with clickable steps that saves a draft after the first step, so it can be finished later. Examples: «Новий ЗІЗ», «Нова модель» ([spec 011](../../specs/admin/products/011-product-create-pages/README.md)).
- **Price list rows:** a list whose objects have several priced variants shows one row per object with the lowest price per quantity tier («від 1 364,17 ₴», mono, right-aligned) and a chevron in the first column that inserts the variants as tinted detail rows under it (`ReferenceDataGrid` `isDetailRow`, sorting off). Show one price: the published one, or the live one muted before its first publication; a missing price says «Не розраховано». Prices the backend recalculates itself get no recalculation button or stale marker. Example: «Товари» ([spec 012](../../specs/admin/products/012-product-list-prices/README.md)).
- **Status pill:** 24 px, 999 px radius, a 6 px dot, `.light` background and `.main` text, always with a label.
- **Stage board (kanban):** columns on `action.hover` with a colored dot, the stage name, and a count; cards on `background.paper` with a mono number and due date (overdue in `error.main`), title, client and quantity, a 4 px orange progress bar, and a percentage. Columns scroll horizontally on narrow screens. Use it for flows with stages (sewing orders, deals).
- **Side cards:** a right column of 320–340 px on wide screens (cash balance, workload lists with thin bars); below `lg` it moves under the main content.
- **States:** every server-data area shows loading, empty, error with «Повторити», and forbidden states per the [Admin UI rules](admin-ui.md). Empty and error messages are short and in Ukrainian.
- **Dialogs and alerts:** dialogs (confirmations only; forms go into the side panel) 10 px radius with a 700-weight title; alerts use the tone `.light` surface, `text.primary` text, and a tone icon. Destructive confirmations use a contained `error` button.

## Checklist for a new feature

1. Colors, fonts, radii, and durations come only from the theme.
2. One orange primary action per area; orange text uses `primary.dark`.
3. Numbers, sums, document numbers, and dates are mono and tabular; numbers right-aligned.
4. Statuses are pills with text.
5. Loading, empty, error, and forbidden states exist.
6. Checked in light and dark themes, at phone, tablet, and desktop widths, with the sidebar expanded and collapsed.
7. Adding and editing a list row uses the reference side panel, not a dialog or a page; creating a product-like object uses a full create page.
8. New routes are added to `apps/admin-react/src/app/router/navigation/legacy-menu-<section>.ts` (work, office, data, admin) so they appear in the sidebar and breadcrumbs.

## Do and don't

- Do keep pages dense and scannable: labels small, values large.
- Do use the sidebar and breadcrumbs for navigation instead of in-page back links where possible.
- Don't add gradients, glass effects (except the top bar blur), colored left borders on cards, heavy shadows on flat content, or emoji as icons.
- Don't use white text on orange, orange body text, or color as the only signal.
- Don't introduce another typeface or local design tokens in a feature.
