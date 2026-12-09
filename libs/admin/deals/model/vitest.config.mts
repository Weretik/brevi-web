import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  resolve: { tsconfigPaths: true },
  cacheDir: '../../../../node_modules/.vite/libs/admin/deals/model-tests',
  test: { name: 'admin-deals-model', environment: 'node', include: ['src/**/*.test.ts'] },
});
