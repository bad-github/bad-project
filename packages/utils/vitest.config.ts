import {defineConfig} from 'vitest/config';
import base from '@workspace/vitest-config/base.js';

export default defineConfig({
  ...base,
  test: {
    ...base.test,
    // 其他存量测试仍由 Node 运行，避免被 Vitest 重复收集。
    include: ['tests/shortcut.test.ts'],
  },
});
