import { defineConfig } from 'vitest/config';
import path from 'node:path';
export default defineConfig({
  resolve: {
    alias: { '@': path.resolve('src'), 'server-only': path.resolve('tests/unit/server-only.ts') },
  },
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/component/**/*.test.tsx'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/generated/**', 'src/**/*.d.ts'],
      reporter: ['text-summary', 'json-summary', 'lcov'],
    },
    // Production has no default target. Unit adapters use an explicit local fixture.
    env: { BACKEND_BASE_URL: 'http://127.0.0.1:3457' },
  },
});
