import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Genera le icone PNG dell'app a partire da public/logo.svg (npm run icone).
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, padding: 0 },
    apple: { ...minimal2023Preset.apple, padding: 0 },
  },
  images: ['public/logo.svg'],
});
