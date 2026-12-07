import { DEFAULT_LOCALE, LOCALES } from './locales';

/** What the site proxy does with a request path that is not under a prefixed language. */
export type LocaleRoute =
  /** A 301 to the address without the retired `/uk` prefix. */
  | { kind: 'redirect'; path: string }
  /** Renders the Ukrainian page `[locale=uk]/<path>` while the address bar keeps the path. */
  | { kind: 'rewrite'; path: string }
  /** A prefixed language such as `/ru/...`: Next.js routes it as it is. */
  | { kind: 'pass' };

const PREFIXED_LOCALES = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);

const startsWithSegment = (pathname: string, segment: string) =>
  pathname === `/${segment}` || pathname.startsWith(`/${segment}/`);

/**
 * Ukrainian pages have no prefix (`/catalog/kurtky`): they are rendered by `[locale]` with `uk`, so the proxy
 * rewrites them under `/uk`. An address with the retired `/uk` prefix gets a permanent redirect to the same page
 * without it, so old links and indexed addresses keep working. Russian pages stay under `/ru`.
 */
export function routeLocalePath(pathname: string): LocaleRoute {
  if (startsWithSegment(pathname, DEFAULT_LOCALE)) {
    return { kind: 'redirect', path: pathname.slice(DEFAULT_LOCALE.length + 1) || '/' };
  }
  if (PREFIXED_LOCALES.some((locale) => startsWithSegment(pathname, locale)))
    return { kind: 'pass' };
  return { kind: 'rewrite', path: `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}` };
}
