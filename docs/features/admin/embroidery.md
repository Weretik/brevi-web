# «Ціна вишивки»: embroidery and chevron price

**State:** stages 1–2 implemented 2026-11-04, stage 4 («Макет», link to production orders) 2026-11-05, Admin React. Specification: [Admin «Ціна вишивки»](../../specs/admin/embroidery/001-embroidery-price/README.md); formulas and rules in BreviERP `docs/sdd/specs/crm/005-embroidery-price/README.md`. Look: [«Цех»](../../standards/admin/design-system.md), variant A.

## Behavior and routes

| Route                          | Purpose                                                             |
| ------------------------------ | ------------------------------------------------------------------- |
| `/crm/embroidery`              | «Менеджер сервісу › Ціна вишивки» (page `embroidery`): «Розрахунок» |
| `/crm/embroidery?tab=saved`    | «Збережені»: saved calculations, search, side panel, «Повторити»    |
| `…?tab=saved&calculation=42`   | Opens «ВШ-0042» in «Збережені» (link from a production order)       |
| `/crm/embroidery?tab=settings` | «Налаштування» (page `embroidery-settings`, «Редагувати»)           |

- The form on the left, live prices on the right; the server computes prices 300 ms after the last change, so a Manager never receives rates or cost.
- With «Ціна вишивки: собівартість і налаштування» (`embroidery-settings`, Director and Admin by default; ACC-002) the server also sends the cost card, «Розшифровка собівартості», material sums and the roll layout.
- One price «Ціна» with a 100 % markup (client correction 44, 2026-12-13; backend EMB-001 R-17): the price is the cost × 2, then the tax. «Налаштування» shows one «Націнка» with «Назва ціни». Before it there were «Категорія 1» and «Категорія 2» (and before 2026-11-08 «Опт», «Стандарт», «Терміново»); calculations saved then keep their names and prices. The copy icon next to a price copies only its unit price («96,83»); «Копіювати ціни» copies the full text.
- «Зберегти розрахунок» shows the one price («Ціна для клієнта»; a choice only if the settings ever have several) and stores the priced form with frozen rates, that one price and an optional client; an older calculation shows «Стандарт» as «Категорія 1». «Збережені» lists them, a row opens a read-only side panel with «Повторити розрахунок» («Видалити розрахунок» with «Видаляти» on «Ціна вишивки»). «Додати в КП» from that panel appends a row to a chosen КП with the saved price in all three columns (no choice of level); the КП editor's «Вишивка» tile does the same from inside the КП.
- «Макет» in the saved side panel picks one photo of the design from «Медіа» (`MediaPickerDrawer`) or clears it; the workshop sees it in the production order, and «Медіа» does not delete a photo in use.
- «Налаштування» is saved whole with a version (409 → «Оновити»); hoops and extra costs open in `ReferenceEditorDrawer`; the stitch rate comes from «Параметри ціноутворення».

## Structure diagram

```mermaid
flowchart LR
  App[admin-react router: use-embroidery-viewer, RequireRole] --> Feature[embroidery feature: page, tabs, drawers, hooks]
  Feature --> UI[embroidery ui: form cards, price and cost cards, tables, save bar]
  Feature --> Model[embroidery model: form values, settings draft, validation, format]
  Feature --> DA[embroidery data-access: RTK Query]
  Feature --> Ref[references ui: page header, side panel]
  Feature --> Media[media feature: MediaPickerDrawer for «Макет»]
  DA --> Backend[BreviERP /api/crm/embroidery]
```

## Code structure

```text
apps/admin-react/src/app/router/
  use-embroidery-viewer.ts          signed-in user → EmbroideryViewer (Admin edits settings)
  admin-route-definitions.tsx       embroideryRoutes = createEmbroideryRoutes({ useEmbroideryViewer })
  create-admin-router.tsx           /crm/embroidery behind Manager or Admin
  legacy-menu.ts                    «Ціна вишивки»
libs/admin/embroidery/
  model/src/
    entities/                       codes and labels, form setup, calculation, settings, saved
    forms/                          calculation values and request, settings draft and sections
    validators/                     calculation limits, settings rules and counts
    mappers/embroidery-format.ts    money, numbers, minutes, copied price text
  data-access/src/
    api/                            form, calculate (query), settings, saved list/get/save/delete
    mappers/                        contract ↔ model
    validators/                     response shape checks
    errors/                         Ukrainian API messages
  ui/src/
    forms/                          number field, form card
    forms/calculation/              «Що вишиваємо», «Програма», «Як рахувати флізелін», «Додаткові витрати»
    forms/settings/                 «Ставки», «Націнки», «Матеріали», hoop and cost forms
    forms/saved/                    name and client form, «Додати в КП» form
    components/saved/               saved form facts and frozen rates
    components/calculation/         price cards, cost card, roll layout, cost row text
    components/settings/            sticky save bar
    tables/                         cost breakdown, hoops, extra costs, shared settings table, saved list
  feature/src/
    embroidery.routes.tsx           route factory
    pages/embroidery-price-page.tsx header, tabs, keeps both tabs mounted
    components/calculation/         «Розрахунок» layout and copy
    components/settings/            «Налаштування» tab, row side panel, leave dialog
    components/saved/               «Збережені» tab, save panel, saved side panel, «Додати в КП» panel, «Макет»
    hooks/calculation/              form state, debounce, calculate query, copy
    hooks/saved/                    client and КП search for the panels
    hooks/settings/                 settings editor, leave guard
    model/embroidery-viewer.ts      viewer, tab from ?tab=
```

## Tests

- Model: `forms/*.unit.test.ts`, `mappers/embroidery-format.unit.test.ts`. Run `npx nx test admin-embroidery-model`.
- Data access: `mappers/embroidery.mapper.unit.test.ts` (no overrides, Manager without cost, shape check, empty rate vs 0), `mappers/embroidery-saved.mapper.unit.test.ts`. Run `npx nx test admin-embroidery-data-access`.
- UI: number field, price cards, cost row text. Run `npx nx test admin-embroidery-ui`.
- Feature: `pages/embroidery-price-page.component.test.tsx` (Manager calculates without the tab, chevron fields, «Орієнтовна», save with 409 «Оновити», no save with problems, «Зберегти розрахунок», «Збережені», «Повторити» and «Додати в КП»). Run `npx nx test admin-embroidery-feature`.
- Menu and routes: `apps/admin-react/src/app/router/*.test.ts(x)`. Run `npx nx test admin-react -- src/app/router`.
