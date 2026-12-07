# ADR-0003: Ukrainian pages have no language prefix

**Status:** accepted
**Decision date:** 2026-12-07 (owner decision on the SEO specialist's request)
**Owners:** product owner, frontend
**Applications:** `apps/site`; BreviERP «Контент → Переадресації»
**Related:** [ADR-0001](0001-nextjs-public-site.md), [SEO architecture](../platform/seo-architecture.md), [redirects](../../../features/site/redirects.md)

## Context

The site was built with a prefix for every language (`/uk/...`, `/ru/...`) and `/` redirecting to `/uk`. The old `brevi.com.ua` keeps Ukrainian at the root and Russian under `/ru/`, and the SEO specialist asked that the new site do the same: `brevi.com.ua/<page>` is the Ukrainian page. The site is not launched yet, so no indexed `/uk` address is lost.

## Options

| Option                                        | Complexity | Risks                                                                     |
| --------------------------------------------- | ---------- | ------------------------------------------------------------------------- |
| Keep `/uk` and `/ru`                          | none       | every Ukrainian URL changes from the old site; the SEO specialist objects |
| Ukrainian at the root through a proxy rewrite | low        | an unprefixed path may be an old-site address: a page must come first     |
| Move Ukrainian pages out of `app/[locale]`    | high       | every page twice in the route tree                                        |

## Decision and reason

- `localizedPath('uk', path)` gives the path without a prefix; Russian stays under `/ru`. Canonical, `hreflang` (`x-default` is Ukrainian), the sitemap, menus and the language switch all use it.
- `apps/site/src/proxy.ts` rewrites every path that is not under `/ru` to `[locale]` with `uk`, so the address bar keeps the requested URL; `routeLocalePath` in `site-core-i18n` holds the decision and its tests.
- A page of the site comes first. A path the site has no page for reaches `[locale]/[...rest]` (or a missing product, category or article slug) and is looked up in «Переадресації» before the framed 404, as old-site addresses were before.
- The retired `/uk` and `/uk/...` addresses get a 301 to the same page without the prefix.
- BreviERP keeps Ukrainian redirect targets without the prefix; its migration `DropUkrainianPrefixFromRedirects` rewrites the saved ones. The site also drops a `/uk` prefix left in a target, so either side can be deployed first.

## Consequences and verification

- An old-site address equal to a page of the new site shows that page; its redirect is never used.
- Tests: `locale-routing.spec.ts`, `localized-path.spec.ts`, `redirect-path.spec.ts` and the page metadata specs of every site library; BreviERP `SiteRedirectsTests`.
