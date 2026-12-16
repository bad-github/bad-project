import { playwright } from '@vitest/browser-playwright'
import base from '@workspace/vitest-config/base.js'
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

export default mergeConfig(viteConfig, defineConfig({
  optimizeDeps: {
    include: ['react-router/dom'],
  },
  test: {
    ...base.test,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
}))
