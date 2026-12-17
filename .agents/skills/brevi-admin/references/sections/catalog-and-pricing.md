# Catalog and pricing («Товари», prices)

Source: BreviERP feature cards `catalog/*`. Admin pages «Товари», «Новий ЗІЗ», «Нова модель», «Паспорти моделей».

## Concepts

- **Product**: one catalog item of one type, **Sewing** (made in-house) or **PPE** («ЗІЗ», bought from a supplier and
  resold). Working fields: code (sewing model `MOD-…` or PPE site article), section from «Типи і розділи», season,
  active, the director's check and date, link to the current site, short description for a КП.
- **Sewing model and its Articles**: a sewing product owns fabric variants (Articles); each Article is a sale SKU with
  its **one fabric** and metres per product. Everything else (accessories, extra fabrics, operations, services) is
  shared by the model (**composition**). The main fabric is the one of the variant.
- **Sewing price**: calculated, never typed. Inputs: fabric price × metres, accessories × quantity, operation minutes ×
  minute cost, services (other costs), and «Параметри ціноутворення» (salary, overhead, cutting / master / manager /
  bonus multipliers). Result: **three prices** for 1–9, 10–40 and 41+ pieces. Missing data gives named **blockers**,
  never a zero price. Prices are **published automatically** after any change of their inputs.
- **PPE price**: from the versioned **supplier offer** (supplier price, discount, markup rule) and «PPE markup
  rules» (retail / wholesale / large wholesale per PPE group). Also three tiers. A changed supplier price or rule
  appends a new approved offer version.
- **Supplier price import** («Імпорт цін»): PPE supplier sources (Insight XML, СЕМТО PDF uploads; АВ-Центр,
  Перчатка-центр, 3C-Маркет, Трєле fetched every Monday 09:00 and on «Оновити зараз»). Preview first, then apply.
- **Model passport**: one PDF per sewing model from the Media library; auto-link by 3–6 digit article numbers in file
  names.
- Products have no "review" marks: nothing blocks a price on review.

## Main operations

| Task                                            | Operations                                                                                                             |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| List / find products with published prices      | `getProductOverview` (search, filters, paging, `active`, `withoutPassport`), one row `getProductOverviewItem`          |
| Create a model or PPE                           | `getProductCodeCheck` then `createCatalogProduct` (server picks id, slug and next `MOD-`)                              |
| Edit working fields                             | `updateProductOverview`                                                                                                |
| Sewing variants and composition                 | `listSewingArticles`, `createSewingArticle`, `updateSewingArticle`, `getSewingComposition`, `replaceSewingComposition` |
| Why a sewing price is missing; live calculation | `getSewingArticleSummary` (every variant: blockers + published tiers)                                                  |
| Published sewing price                          | `getPublishedSewingPrice`, `getPublishedSewingProducts`                                                                |
| PPE supplier fields and prices                  | `getPpeSupplierOffer`, `updatePpeSupplierOffer`, `getPpeProductPrices`, `previewPpePrices`                             |
| PPE supplier price import                       | `listPpePriceSources`, `importPpeSupplierPrices` (file, multipart: admin only), `refreshPpeSupplierPrices`             |
| Photos / passport                               | `getProductPhotos`, `setProductPhotos`, `getSewingPassport`, `attachSewingPassport`, `autoLinkSewingPassports`         |
| Pricing settings versions                       | `getSewingSettings`, `createSewingSettingsVersion`; services `reviseOtherCost`                                         |

`Products` (`getAdminProducts`, `replaceProduct`, …) is the legacy full-replace API; prefer `ProductOverview`.

## Rules for changes

- A change of a fabric / accessory price, operation minutes or a pricing parameter re-prices **every** sewing product
  that uses it. Saved КП keep their prices until «Перерахувати».
- `importSheetProducts` with `deleteMissing` deletes products not in the sheet: never run it without the owner.
- Delete a product only on a direct request; a product used by КП or production orders may be refused.

## Links

Materials → composition → price → КП lines; PPE supplier → offer → price; product → site page («Контент → Товари»);
model → fabric norms in production; passport → printed production order.
