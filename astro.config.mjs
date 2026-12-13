// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  site: 'https://gmrobotiks.com',
  scopedStyleStrategy: 'class',
  build: { inlineStylesheets: 'always' },
  image: {
    service: {
      entrypoint: './src/lib/image-service.ts',
      config: { avif: { effort: 2 }, webp: { smartSubsample: true } },
    },
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Bricolage Grotesque',
      cssVariable: '--font-display',
      weights: ['400 800'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      optimizedFallbacks: false,
      fallbacks: ['GM Display Fallback', 'GM Display Fallback Android', 'Arial Narrow', 'Arial', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Figtree',
      cssVariable: '--font-body',
      weights: ['300 800'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      optimizedFallbacks: false,
      fallbacks: ['GM Body Fallback', 'GM Body Fallback Android', 'Helvetica Neue', 'Arial', 'sans-serif'],
    },
  ],
});
