import path from 'node:path';

// Nx libraries live outside the app folder, so the workspace root is the build and tracing root.
const workspaceRoot = path.join(import.meta.dirname, '../..');

// Plain ESM, not TypeScript: Node loads it natively, so the Nx plugin and the Cloudflare build need no SWC binding to read it.
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  outputFileTracingRoot: workspaceRoot,
  turbopack: {
    root: workspaceRoot,
  },
  experimental: {
    // The root layout sits under [locale], so unmatched URLs get a global 404 document rendered on the server.
    globalNotFound: true,
    // The «Заявка» form takes a brief or a layout up to 10 MB; the default limit of a Server Action body is 1 MB.
    serverActions: { bodySizeLimit: '11mb' },
    // The catalog loaders cache answers of the BreviERP API with 'use cache'. Cache Components stay off:
    // their runtime prerender does not finish on Cloudflare Workers.
    useCache: true,
  },
  async redirects() {
    // «Регіони» is merged into «Доставка та оплата»; the old addresses keep their place in search results.
    return [
      { source: '/regions', destination: '/delivery-and-payment', permanent: true },
      { source: '/uk/regions', destination: '/delivery-and-payment', permanent: true },
      { source: '/ru/regions', destination: '/ru/delivery-and-payment', permanent: true },
    ];
  },
};

export default nextConfig;
