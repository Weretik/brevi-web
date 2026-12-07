/**
 * The path of an address as BreviERP keeps old addresses: decoded, lower case, without the query, repeated or
 * closing slashes. Null for the root or an address that cannot be decoded.
 */
export function redirectPath(path: string): string | null {
  let value = path.split(/[?#]/)[0] ?? '';
  try {
    value = decodeURIComponent(value);
  } catch {
    return null;
  }
  const parts = value.split('/').filter(Boolean);
  return parts.length === 0 ? null : `/${parts.join('/').toLowerCase()}`;
}

/**
 * The page an old address leads to, only when it is a path of this site (never `//host` or a full link).
 * Ukrainian pages have no prefix; a target still kept with the retired `/uk` prefix loses it, so the site needs
 * no second redirect while BreviERP rewrites its list.
 */
export function findRedirect(redirects: ReadonlyMap<string, string>, path: string): string | null {
  const key = redirectPath(path);
  const target = key === null ? undefined : redirects.get(key);
  if (!target || !/^\/(?!\/)/.test(target)) return null;
  if (target === '/uk') return '/';
  return target.startsWith('/uk/') ? target.slice(3) : target;
}
