import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { corDoTopo } from '../lib/cor.ts';

/** Logo para o Google: quadrado, em PNG e com fundo claro. */
export const GET: APIRoute = async () => {
  const logo = await sharp(await readFile('src/assets/marca/n3-logo-verde.svg'), { density: 200 })
    .resize({ width: 400, height: 400, fit: 'inside' })
    .toBuffer();
  const png = await sharp({ create: { width: 512, height: 512, channels: 3, background: corDoTopo('papel') } })
    .composite([{ input: logo, gravity: 'centre' }])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};
