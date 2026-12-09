import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../../../node_modules/.vite/libs/admin/counterparties/model-tests',
  test: { name: 'admin-counterparties-model', environment: 'node', include: ['src/**/*.test.ts'] },
});
