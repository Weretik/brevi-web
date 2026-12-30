import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  resolve: { tsconfigPaths: true },
  cacheDir: '../../../../node_modules/.vite/libs/admin/correspondence/model-tests',
  test: { name: 'admin-correspondence-model', environment: 'node', include: ['src/**/*.test.ts'] },
});
