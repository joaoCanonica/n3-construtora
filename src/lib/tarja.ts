import sharp from 'sharp';
import { tracado } from './traco.ts';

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
