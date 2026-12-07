import { DEFAULT_LOCALE, LOCALES, isLocale } from './locales';

import type { Locale } from './locales';

const normalizePath = (path: string): string => {
  const withoutQuery = path.split(/[?#]/)[0] ?? '';
  const trimmed = withoutQuery.replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
};

/**
 * Builds a site path from a locale-free path. Ukrainian, the default language, has no prefix (`/catalog/kurtky`,
 * home `/`); Russian is under `/ru` (`/ru/catalog/kurtky`, home `/ru`).
 */
export function localizedPath(locale: Locale, path = '/'): string {
  const page = normalizePath(path);
  return locale === DEFAULT_LOCALE ? page || '/' : `/${locale}${page}`;
}

/**
 * Removes the locale prefix: `/ru/contacts` and the retired `/uk/contacts` become `/contacts`, `/ru` becomes `/`;
 * a path without a prefix is already a Ukrainian page.
 */
export function stripLocale(pathname: string): string {
  const [first, ...rest] = normalizePath(pathname).split('/').filter(Boolean);
  const segments = first && isLocale(first) ? rest : [first, ...rest].filter(Boolean);
  return segments.length ? `/${segments.join('/')}` : '/';
}

/** The same page in another language, used by the language switch. */
export function switchLocalePath(pathname: string, locale: Locale): string {
  return localizedPath(locale, stripLocale(pathname));
}

/** Paths of one page in every locale, keyed by locale. */
export function localizedPaths(path: string): Record<Locale, string> {
  return Object.fromEntries(
    LOCALES.map((locale) => [locale, localizedPath(locale, path)]),
  ) as Record<Locale, string>;
}
