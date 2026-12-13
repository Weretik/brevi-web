import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../../../node_modules/.vite/libs/admin/telephony/data-access-tests',
  resolve: { tsconfigPaths: true },
  test: {
    name: 'admin-telephony-data-access',
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
