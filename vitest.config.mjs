import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      'server-only': path.resolve(import.meta.dirname, 'tests/server-only-stub.js'), // الحزمة بترمي خطأ برّه سيرفر Next
    },
  },
  test: { environment: 'node', include: ['tests/**/*.test.js'], env: { JWT_SECRET: 'test-secret-test-secret-test-secret-123456' } },
});
