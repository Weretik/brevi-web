export const redirectLimits = { path: 500, note: 200 } as const;

export interface RedirectFormValues {
  fromPath: string;
  toPath: string;
  note: string;
}

export type RedirectErrors = Partial<Record<keyof RedirectFormValues, string>>;

/** The path of an address as the server compares it; null for an empty address or the site root. */
export function redirectPath(address: string): string | null {
  let value = address.trim();
  if (value === '') return null;
  const scheme = /^https?:\/\/[^/]*/i.exec(value);
  if (scheme) value = value.slice(scheme[0].length);
  value = value.split(/[?#]/)[0] ?? '';
  try {
    value = decodeURIComponent(value);
  } catch {
    return null;
  }
  const parts = value.split('/').filter(Boolean);
  return parts.length === 0 ? null : `/${parts.join('/').toLowerCase()}`;
}

/**
 * The page of the new site as the server keeps it: Ukrainian pages have no prefix and the home page is `/`, Russian
 * pages are under `/ru`; the retired `/uk` prefix is dropped. Null for an empty address.
 */
export function redirectTargetPath(address: string): string | null {
  const trimmed = address.trim();
  if (trimmed === '') return null;
  const path = redirectPath(trimmed);
  if (path === null) return isSiteRoot(trimmed) ? '/' : null;
  if (path === '/uk') return '/';
  return path.startsWith('/uk/') ? path.slice(3) : path;
}

/** `/`, `https://brevi.com.ua` or `https://brevi.com.ua/?utm=1`: the home page, never a bare query. */
const isSiteRoot = (address: string) => {
  const host = /^https?:\/\/[^/?#]+/i.exec(address);
  const path = (host ? address.slice(host[0].length) : address).split(/[?#]/)[0] ?? '';
  return host !== null ? /^\/*$/.test(path) : /^\/+$/.test(path);
};

/** Checks the side panel before saving; the server checks the same and more. */
export function validateRedirect(values: RedirectFormValues): RedirectErrors {
  const errors: RedirectErrors = {};
  const from = redirectPath(values.fromPath);
  const to = redirectTargetPath(values.toPath);
  if (from === null || /\s/.test(from) || from.length > redirectLimits.path)
    errors.fromPath = 'Вкажіть стару адресу, наприклад /specodyag-litnij.';
  if (to === null || /\s/.test(to) || to.length > redirectLimits.path)
    errors.toPath =
      'Вкажіть сторінку нового сайту, наприклад /catalog/kostyumy або /ru/catalog/kostyumy.';
  else if (from !== null && from === to) errors.toPath = 'Стара і нова адреси однакові.';
  if (values.note.trim().length > redirectLimits.note)
    errors.note = `Примітка — не більше ${redirectLimits.note} символів.`;
  return errors;
}
