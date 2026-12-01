import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      injectRegister: null,
      registerType: 'prompt',
      manifest: {
        name: 'Лапы дома',
        short_name: 'Лапы дома',
        description: 'Карточки питомцев, кормление и дневник здоровья.',
        lang: 'ru',
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#faf8f2',
        background_color: '#faf8f2',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,webmanifest,png,svg,webp,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
  base: './',
  server: { strictPort: true },
  preview: {
    strictPort: true,
    https: process.env.LAPY_HTTPS === '1' ? {
      key: readFileSync('certs/local-key.pem'),
      cert: readFileSync('certs/local.pem'),
    } : undefined,
  },
})
