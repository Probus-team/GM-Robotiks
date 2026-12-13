// Robot and scene assets via astro:assets, with unified responsive width ladders for cache reuse.
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import posterLandscape from '../assets/hero/poster-landscape.webp';
import posterPortrait from '../assets/hero/poster-portrait.webp';

export const WIDTHS = {
  cutoutThumb: [240, 480],
  cutoutHero: [480, 800, 1200],
  scene: [640, 1200, 1600],
  showcaseStill: [640, 1200, 1600, 2400],
  heroLandscape: [960, 1440, 1920],
  heroPortrait: [480, 720],
};

const load = (modules: Record<string, ImageMetadata>) =>
  Object.fromEntries(Object.entries(modules).map(([p, img]) => [p.split('/').pop()!.replace(/\.\w+$/, ''), img]));

const cutouts = load(import.meta.glob<ImageMetadata>('../assets/robots/*.webp', { eager: true, import: 'default' }));
const scenes = load(import.meta.glob<ImageMetadata>('../assets/scenes/*.webp', { eager: true, import: 'default' }));

export const robotCutout = (id: string): ImageMetadata => {
  if (!cutouts[id]) throw new Error(`Missing cut-out for robot "${id}" in src/assets/robots`);
  return cutouts[id];
};

export const robotScene = (id: string): ImageMetadata | undefined => scenes[id];

export const scene = (id: string): ImageMetadata => {
  if (!scenes[id]) throw new Error(`Missing scene "${id}" in src/assets/scenes`);
  return scenes[id];
};

export async function heroPosters() {
  const [landAvif, landWebp, portAvif, portWebp] = await Promise.all([
    getImage({ src: posterLandscape, widths: WIDTHS.heroLandscape, format: 'avif' }),
    getImage({ src: posterLandscape, widths: WIDTHS.heroLandscape, format: 'webp' }),
    getImage({ src: posterPortrait, widths: WIDTHS.heroPortrait, format: 'avif' }),
    getImage({ src: posterPortrait, widths: WIDTHS.heroPortrait, format: 'webp' }),
  ]);
  return { sizes: '100vw', landAvif, landWebp, portAvif, portWebp };
}
