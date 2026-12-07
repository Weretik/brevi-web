import { isLocale, localizedPath } from '@site/core/i18n';
import { redirectOrNotFound } from '@site/redirects/data-access';
import { notFound } from 'next/navigation';

/**
 * Unknown paths: an old address known to «Контент → Переадресації» gets a permanent redirect to its new page;
 * the rest get the 404 inside the site frame from `[locale]/not-found.tsx`, so the visitor keeps the menu and
 * the phone. Ukrainian paths have no prefix (the proxy rewrites them under `uk`), so `/specodyag-litnij` is
 * looked up as it is, and `/ru/...` with its prefix.
 */
export default async function UnknownPage({ params }: PageProps<'/[locale]/[...rest]'>) {
  const { locale, rest } = await params;
  if (!isLocale(locale)) notFound();
  return redirectOrNotFound(localizedPath(locale, `/${rest.join('/')}`));
}
