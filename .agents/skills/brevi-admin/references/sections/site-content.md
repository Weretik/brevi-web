# Public site content («Контент») and media («Медіатека»)

Source: BreviERP feature cards `content/*`, `media/library.md`. Admin and the Director edit, Manager reads, the
«SEO-фахівець» role edits content without delete. All texts are in Ukrainian and Russian.

## Concepts

- **Product pages** (`ContentProducts`, «Контент → Товари»): the site page of each catalog product: «Показувати на
  сайті», address after `/product/`, name, SEO title and description, short facts, description blocks,
  characteristics, site categories (`categoryIds`). Name, code, photo, fabrics and prices come from the catalog and
  cannot be changed here. The site shows a product only when the mark is set **and** the catalog product is active.
- **Site categories** (`SiteCategories`, «Розділи»): a two-level tree with mark, address, order, name, SEO and text; a
  category with subcategories cannot be deleted; deleting removes texts and links, never products.
- **Articles** (`ContentArticles`): address, date, mark, cover, title, short text, SEO and body with pictures from the
  «Фото» library (by id).
- **Redirects** (`ContentRedirects`): 301 from an old address to a new page; a changed page address makes its redirect
  by itself.
- **Site settings**: fixed pages SEO (`SitePages`), analytics and verification codes (`SiteSeoSettings`), company
  facts (`SiteCompany`), «Наші роботи» (`SiteWorks`), «Сертифікати» (`SiteCertificates`).
- **SEO overview** (`getSeoOverview`): what the site misses: empty or long texts, repeated titles, missing Russian.
- Everything is saved **as a whole with a revision check**; a taken address or a stale revision is refused with a
  Ukrainian message. Long texts are rich text blocks, not Markdown.
- **Media** (`MediaFolders`, `MediaFiles`): photos and PDF documents on the CDN in folders; products, articles and КП
  keep the photo id. Upload is a file (admin only from the CLI side); search, rename, move and delete work.

## Main operations

`getContentProducts` (`categoryId`, 0 = none) / `getContentProduct` / `saveContentProduct` /
`setContentProductVisibility`; `getSiteCategories` / `getSiteCategory` / `saveSiteCategory` /
`reorderSiteCategories`; `getContentArticles` / `getContentArticle` / `saveContentArticle`; `getSiteRedirects` /
`createSiteRedirect`; `getSitePages` / `saveSitePage`; `getSiteCompany` / `saveSiteCompany`; `getSeoOverview`;
`searchMediaFiles`, `getMediaFolders`, `moveMediaFiles`.

## Rules for changes

- `save…` operations replace the whole page: read it first, change the asked fields, keep the revision.
- Turning a page or category off removes it from the public site at once (cached up to a few minutes): confirm.
- SEO texts: keep titles under ~60 and descriptions under ~160 characters, both languages; check `getSeoOverview`.
- Old-site imports (`importOldSite…`, `transferSite…`) are one-time transfers: not for daily work.
