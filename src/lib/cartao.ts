import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { corDoTopo } from './cor.ts';
import { AVISO_RENDER, midia } from './midia.ts';
import type { Pagina } from './paginas.ts';
import { emLinhas } from './traco.ts';

const [L, A, PAINEL, MARGEM] = [1200, 630, 600, 56];

/** Cartão de compartilhamento: a cor da hora de um lado, a fachada do outro. */
export async function cartao(p: Pagina, registro: string | null): Promise<Buffer> {
  const fundo = corDoTopo(p.hora);
  const tinta = corDoTopo(p.hora === 'noite' ? 'papel' : 'noite');
  const foto = await sharp(p.fachada)
    .resize({ width: L - PAINEL, height: A, fit: 'cover', position: 'centre' })
    .toBuffer();
  const titulo = await emLinhas(p.cartao, 78, PAINEL - 2 * MARGEM, 'titulo');
  const aviso = [midia(p.fachada).ilustrativa && `${AVISO_RENDER}.`, registro].filter(Boolean).join(' ');
  const nota = await emLinhas(aviso, 21, PAINEL - 2 * MARGEM);
  const marca = (await readFile('src/assets/marca/n3-horizontal-verde.svg', 'utf8'))
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replaceAll(/fill="#[0-9a-f]+"/gi, `fill="${tinta}"`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PAINEL}" height="${A}"><rect width="100%" height="100%" fill="${fundo}"/><g transform="translate(${MARGEM} 52) scale(.066)">${marca}</g><g fill="${tinta}">${titulo
    .map((t, i) => t.svg(MARGEM - 3, 250 + 80 * i))
    .join('')}${nota.map((t, i) => t.svg(MARGEM, A - 52 - 30 * (nota.length - 1 - i))).join('')}</g></svg>`;
  return sharp({ create: { width: L, height: A, channels: 3, background: fundo } })
    .composite([
      { input: foto, left: PAINEL, top: 0 },
      { input: Buffer.from(svg), left: 0, top: 0 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}
