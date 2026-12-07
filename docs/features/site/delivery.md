# Site: «Доставка та оплата» page

**Status:** code exists, checked 2026-11-20 (block «Працюємо по всій Україні» with the map). Specification: [«Доставка та оплата» page](../../specs/site/delivery/001-delivery/README.md). Since 2026-12-07 it also holds the former «Регіони» page (see below).

`/delivery-and-payment` and `/ru/delivery-and-payment` show how Brevi ships and how to pay: four delivery ways with their cost, the footnote about what the cost depends on, payment rules, bank details, how to order from another city (four steps), «Працюємо по всій Україні» with the map, the 14 cities Brevi ships to (each of the 13 [city pages](city-pages.md) cities links to its «Пошиття» and «Робочий одяг» pages) and the phone. The text and numbers are from the live `brevi.com.ua` page; Russian is its translation. The page is static and reads no API.

Bank details (`recipient`, `edrpou`, `iban`, `bank`) come from «Контакти та компанія» (`loadSiteCompany`). The sentence of the live page about paying by card on the site is left out: the new site has no online payment.

`DeliveryAcrossUkraine` is the shared block «Працюємо по всій Україні»: delivery by Nova Poshta and SAT across Ukraine, three short facts, a link to this page, and a stylised map (`UkraineMap`) with stitched routes from Poltava to six cities. The map outline is static data in `map/ukraine-outline.ts`, projected from the Natural Earth 1:50m borders (public domain) with Crimea. It has no online-order or order-status wording. The home and this page show it; the city pages will too.

## Former «Регіони» page

`/regions` and `/ru/regions` (and the old `/uk/regions`) were merged into this page on 2026-12-07 because two pages said the same about delivery. The route and the `site-regions-*` libraries are gone; `next.config.mjs` answers the old addresses with a permanent redirect (308) to `/delivery-and-payment` and `/ru/delivery-and-payment`. The steps and cities blocks moved here; the repeated lead, the second map, the Poltava block (already in the four delivery ways) and the second call to order were dropped. The footer «Доставка по всій Україні», the catalog menu «Усі міста» and the city pages link here. The page key `regions` of «Контент → Сторінки сайту» stays in BreviERP until the backend drops it; the site no longer reads it.

## Structure diagram

```mermaid
flowchart LR
  Route["apps/site: [locale]/delivery-and-payment/page.tsx"] --> Feature["site-delivery-feature: DeliveryPage"]
  Route --> PageSeo["site-delivery-seo: metadata"]
  Feature --> Ui["site-delivery-ui: blocks, dictionary"]
  Feature --> Seo["site-core-seo: JsonLd, BreadcrumbList"]
  Feature --> Shared["site-shared-ui: PageSection"]
  Ui --> Shared
  Feature --> Company["site-settings-data-access: loadSiteCompany"]
```

## Code structure

```text
apps/site/src/app/[locale]/delivery-and-payment/page.tsx  # route
libs/site/
├── delivery/feature/src/lib/delivery-page.tsx   # block order, links, JSON-LD
├── delivery/ui/src/lib/
│   ├── i18n/                                    # delivery-dictionary, delivery-regions-dictionary (steps, cities)
│   ├── sections/                                # delivery-options, -steps, -payment, -cities, -contact
│   └── map/                                     # delivery-across-ukraine, ukraine-map, ukraine-outline (data)
├── delivery/seo/src/lib/delivery-metadata.ts
└── core/config/src/lib/company.ts               # bankDetails
```

## Tests

- `libs/site/delivery/ui/src/lib/delivery-ui.spec.tsx`
- `libs/site/delivery/feature/src/lib/delivery-page.spec.tsx`
- `libs/site/delivery/seo/src/lib/delivery-seo.spec.ts`

Run one project: `npx nx test site-delivery-ui`. All site libraries: `npm run test:site`.
