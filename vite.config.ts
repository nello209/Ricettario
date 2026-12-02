import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// base relativo: la build funziona sia alla radice di un dominio sia in una
// sottocartella (es. GitHub Pages), perché l'app usa il router a hash.
export default defineConfig({
  base: './',
  server: { port: 5173, host: true },
  preview: { port: 4173, host: true },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'logo.svg'],
      manifest: {
        name: 'Ricettario',
        short_name: 'Ricettario',
        description: 'Le mie ricette, sempre a portata di mano, anche offline.',
        lang: 'it',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#f3e7d5',
        theme_color: '#f3e7d5',
        categories: ['food', 'lifestyle'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Tutto in precache: app, font e foto in /public/foto restano disponibili offline.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,webp,jpg,jpeg,avif,ico}'],
        globIgnores: ['**/*vietnamese*'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: 'index.html',
      },
    }),
  ],
});
