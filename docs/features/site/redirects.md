# Site: redirects of old addresses

**Status:** code exists, checked 2026-11-11. Backend: BreviERP CNT-005; Admin: [«Контент → Переадресації»](../admin/content.md).

An address the site does not have is looked up in the redirects staff keep in «Контент → Переадресації» before the 404 page is shown. A known address gets a permanent redirect (308, which search engines treat like 301) to its new page; the rest get the framed 404. This covers old-site addresses without a prefix (`/specodyag-litnij`, `/zahyst-ruk/rukavychky-x`), old `/ru/...` addresses, and product, category and article pages whose address staff changed (`/product/old-slug`, `/ru/product/old-slug`). Only paths of this site are followed (never `//host` or a full link); a target still kept with the retired `/uk` prefix loses it, so the site and the BreviERP migration `DropUkrainianPrefixFromRedirects` can go out in either order. The list comes from the BreviERP public API `/api/public/redirects`, which already follows chains to the final page, and is kept five minutes (a failed read one minute); an unavailable API gives plain 404s.

## Structure diagram

```mermaid
flowchart LR
  Proxy["apps/site: proxy.ts (no prefix → uk page, /uk/... → 301)"] --> Rest["[locale]/[...rest]/page.tsx"]
  Rest --> Data["site-redirects-data-access: redirectOrNotFound"]
  Product["[locale]/product/[product]"] --> Data
  Category["[locale]/catalog/[category]"] --> Data
  Article["[locale]/articles/[slug]"] --> Data
  Data --> Api["BreviERP /api/public/redirects"]
```

## Code structure

```text
apps/site/src/proxy.ts                                  # Ukrainian paths have no prefix: rewritten to [locale=uk]; /uk/... → 301
apps/site/src/app/[locale]/[...rest]/page.tsx           # unknown path: redirect or framed 404
apps/site/src/app/[locale]/{product,catalog,articles}/  # a missing slug: redirect or 404
libs/site/redirects/data-access/src/lib/
  redirect-or-not-found.ts                              # permanentRedirect or notFound
  redirects-loader.ts                                   # cached list, tag `redirects`, shape check
  redirect-path.ts                                      # address as the Admin keeps it, lookup inside the site
```

## Tests

`npx nx test site-redirects-data-access` (`redirect-path.spec.ts`).
