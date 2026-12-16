import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // 应用的公共基础路径；Vite 同时通过 import.meta.env.BASE_URL 暴露此值，供路由使用。
  base: '/editor/',
  devtools: false,
  plugins: [react()],
  resolve: {
    alias: {
      '@workspace/tiptap-editor': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
