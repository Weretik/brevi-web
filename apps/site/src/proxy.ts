import { routeLocalePath } from '@site/core/i18n';
import { NextResponse } from 'next/server';

import type { NextRequest } from 'next/server';

/**
 * Ukrainian pages have no language prefix: `/catalog/kurtky` is rewritten to the `[locale]` route with `uk` while
 * the address bar keeps the requested URL. A path the site has no page for, such as the old-site address
 * `/specodyag-litnij`, reaches `[locale]/[...rest]`, which answers a permanent redirect from «Переадресації» or the
 * framed 404. The retired `/uk/...` addresses get a 301 to the same page without the prefix.
 */
export function proxy(request: NextRequest) {
  const route = routeLocalePath(request.nextUrl.pathname);
  if (route.kind === 'pass') return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = route.path;
  return route.kind === 'redirect' ? NextResponse.redirect(url, 301) : NextResponse.rewrite(url);
}

export const config = {
  // Static literal required by Next.js: keep the prefixed locale list in sync with LOCALES in @site/core/i18n.
  // Skips Russian paths, route handlers under /api/, Next.js internals, and files with an extension.
  matcher: ['/', '/((?!ru(?:/|$)|api/|_next/|.*\\..*).+)'],
};
