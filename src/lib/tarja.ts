import { readFile } from 'node:fs/promises';
import { create, type Font } from 'fontkitten';
import sharp from 'sharp';

const FONTE = 'node_modules/@fontsource-variable/red-hat-text/files/red-hat-text-latin-wght-normal.woff2';
let fonte: Font | undefined;

/** Texto vira traçado: o servidor de build pode não ter fonte nenhuma. */
async function tracado(texto: string, tamanho: number) {
  if (!fonte) {
    const f = create(await readFile(FONTE));
    if (f.isCollection) throw new Error(`${FONTE} tem mais de uma fonte`);
    fonte = f;
  }
  const escala = tamanho / fonte.unitsPerEm;
  let x = 0;
  let d = '';
  for (const letra of texto) {
    const g = fonte.glyphForCodePoint(letra.codePointAt(0) ?? 32);
    d += `<path transform="translate(${x})" d="${g.path.toSVG()}"/>`;
    x += g.advanceWidth;
  }
  return { svg: (px: number, py: number) => `<g transform="translate(${px} ${py}) scale(${escala} ${-escala})">${d}</g>`, largura: x * escala };
}

/** JPEG com uma tarja embaixo. Fora do site a imagem não tem legenda, então o aviso vai dentro dela. */
export async function comTarja(arquivo: string, linhas: string[], cores: { fundo: string; texto: string }): Promise<Buffer> {
  const { data, info } = await sharp(arquivo)
    .resize({ width: 1440, height: 1440, fit: 'inside' })
    .flatten({ background: cores.fundo })
    .toBuffer({ resolveWithObject: true });
  const margem = Math.round(info.width * 0.03);
  let tamanho = Math.round(info.width * 0.026);
  let textos = await Promise.all(linhas.map((l) => tracado(l, tamanho)));
  const maior = Math.max(...textos.map((t) => t.largura));
  if (maior > info.width - 2 * margem) {
    tamanho *= (info.width - 2 * margem) / maior;
    textos = await Promise.all(linhas.map((l) => tracado(l, tamanho)));
  }
  const altura = Math.round(tamanho * (1.5 * linhas.length + 1.1));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${info.width}" height="${altura}"><rect width="100%" height="100%" fill="${cores.fundo}"/><g fill="${cores.texto}">${textos
    .map((t, i) => t.svg(margem, tamanho * (1.55 + 1.5 * i)))
    .join('')}</g></svg>`;
  return sharp(data)
    .extend({ bottom: altura, background: cores.fundo })
    .composite([{ input: Buffer.from(svg), top: info.height, left: 0 }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}
