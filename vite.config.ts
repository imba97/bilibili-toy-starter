// filepath: vite.config.ts
//
// IMPORTANT for the Bilibili Toy platform:
//   - `base: './'` produces RELATIVE asset URLs so the built bundle can be
//     hosted under `/toy/<slug>/` without 404s.
//   - No `historyApiFallback`-style rewrites — Toy pages are static SPAs.

import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import buildStamp from 'unplugin-build-stamp/vite'
import vue from '@vitejs/plugin-vue'
// Vue Router 5 built-in file-based routing (src/pages/ → routes).
// MUST be placed before vue() so <route> blocks in SFCs are picked up.
import VueRouter from 'vue-router/vite'
import UnoCSS from 'unocss/vite'

export default defineConfig({
  // --- Vite (base) ---
  base: './',
  plugins: [
    buildStamp({ cwd: fileURLToPath(new URL('.', import.meta.url)) }),
    VueRouter({ caseSensitive: false }),
    vue(),
    UnoCSS()
  ],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },

  build: {
    target: 'esnext',
    outDir: 'dist',
    assetsInlineLimit: 0,
    // Keep filenames predictable so users can verify dist/ contents by eye.
    rolldownOptions: {
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    }
  },

  server: {
    port: 5173,
    open: false
  },

  preview: {
    port: 4173
  }
})
