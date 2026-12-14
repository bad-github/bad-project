import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: false,
  plugins: [react()],
  resolve: {
    alias: {
      '@workspace/tiptap-editor': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
