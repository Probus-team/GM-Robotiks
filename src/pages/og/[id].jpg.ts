// 1200×630 link-preview JPEG per robot, built statically.
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp, { type OutputInfo } from 'sharp';
import { robots } from '../../data/robots';

export const getStaticPaths: GetStaticPaths = () => robots.map((robot) => ({ params: { id: robot.id } }));

const root = process.cwd();
const bgSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#123559"/><stop offset="0.6" stop-color="#0e2942"/><stop offset="1" stop-color="#0a1c2b"/></linearGradient><radialGradient id="glow" cx="0.68" cy="0.86" r="0.45"><stop offset="0" stop-color="#2a8cff" stop-opacity="0.45"/><stop offset="1" stop-color="#2a8cff" stop-opacity="0"/></radialGradient><linearGradient id="floor" x1="0" x2="1"><stop offset="0" stop-color="#6fb2ea" stop-opacity="0"/><stop offset="0.25" stop-color="#6fb2ea"/><stop offset="0.75" stop-color="#6fb2ea"/><stop offset="1" stop-color="#6fb2ea" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#glow)"/><rect x="380" y="566" width="820" height="3" fill="url(#floor)"/></svg>`);

// Pre-render the shared background + logo once into raw pixels across all robot OG routes.
let baseCard: Promise<{ data: Buffer; info: OutputInfo }> | undefined;
const getBaseCard = () => (baseCard ??= (async () => {
  const logo = await sharp(await readFile(join(root, 'public/brand/logo-full-white.png'))).resize({ width: 300 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return sharp(bgSvg)
    .composite([{ input: logo.data, raw: { width: logo.info.width, height: logo.info.height, channels: 4 }, left: 64, top: 64 }])
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
})());

export const GET: APIRoute = async ({ params }) => {
  const [base, cutout] = await Promise.all([
    getBaseCard(),
    sharp(await readFile(join(root, 'src/assets/robots', `${params.id!}.webp`)))
      .resize({ width: 640, height: 500, fit: 'inside' })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true }),
  ]);
  const jpeg = await sharp(base.data, { raw: { width: base.info.width, height: base.info.height, channels: 4 } })
    .composite([{
      input: cutout.data,
      raw: { width: cutout.info.width, height: cutout.info.height, channels: 4 },
      left: Math.round(790 - cutout.info.width / 2),
      top: 566 - cutout.info.height,
    }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { 'Content-Type': 'image/jpeg' } });
};
