import { legacyGroups } from '../navigation/legacy-menu';

/** Pages reached from inside another page, not from the menu. */
const innerPages: readonly (readonly [string, string | readonly string[]])[] = [
  ['/crm/clients', 'counterparties'],
  ['/crm/tasks', 'tasks'],
  ['/crm/quote-introductions', 'quotes'],
  ['/crm/quote-settings', 'quote-settings'],
  ['/references/fabric', 'materials'],
  ['/references/garment-accessory', 'materials'],
  ['/references/supplier', 'counterparties'],
  ['/references/counterparties', 'counterparties'],
  ['/references/media', 'media'],
  ['/accounting', 'accounting'],
];

const pagePaths: readonly (readonly [string, string | readonly string[]])[] = [
  ...legacyGroups.flatMap((group) =>
    group.items.flatMap((item) =>
      item.path && item.access ? [[item.path, item.access] as const] : [],
    ),
  ),
  ...innerPages,
].sort(([a], [b]) => b.length - a.length);

/** The «Права доступу» pages a URL belongs to (any of them opens it): the longest menu path it starts with, or none. */
export function accessPagesOf(pathname: string): readonly string[] {
  const match = pagePaths.find(([path]) => pathname === path || pathname.startsWith(`${path}/`));
  return match ? [match[1]].flat() : [];
}
