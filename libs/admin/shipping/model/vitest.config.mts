import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  resolve: { tsconfigPaths: true },
  cacheDir: '../../../../node_modules/.vite/libs/admin/shipping/model-tests',
  test: { name: 'admin-shipping-model', environment: 'node', include: ['src/**/*.test.ts'] },
});
