import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  resolve: { tsconfigPaths: true },
  cacheDir: '../../../../node_modules/.vite/libs/admin/manager-payroll/model-tests',
  test: { name: 'admin-manager-payroll-model', environment: 'node', include: ['src/**/*.test.ts'] },
});
