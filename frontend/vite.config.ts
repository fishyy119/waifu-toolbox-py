import { fileURLToPath, URL } from 'node:url'

import solid from '@solidjs/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [solid(), tailwindcss()],
  resolve: {
    alias: {
      '@ui': fileURLToPath(new URL('./src/shared/ui', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: { '/api': 'http://127.0.0.1:3039' },
  },
  build: {
    target: 'es2022',
    outDir: '../src/waifu_toolbox/frontend',
    emptyOutDir: true,
  },
})
