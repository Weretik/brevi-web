import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/brevi-cli-tests',
  test: { name: 'brevi-cli', environment: 'node', include: ['src/**/*.test.ts'] },
});
