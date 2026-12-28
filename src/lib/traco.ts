import { readFile } from 'node:fs/promises';
import { create, type Font } from 'fontkitten';

const FONTES = {
  texto: 'node_modules/@fontsource-variable/red-hat-text/files/red-hat-text-latin-wght-normal.woff2',
  titulo: 'node_modules/@fontsource/alegreya-sans/files/alegreya-sans-latin-300-normal.woff2',
};
const abertas = new Map<string, Font>();

async function abrir(qual: keyof typeof FONTES): Promise<Font> {
  const pronta = abertas.get(qual);
  if (pronta) return pronta;
  const f = create(await readFile(FONTES[qual]));
  if (f.isCollection) throw new Error(`${FONTES[qual]} tem mais de uma fonte`);
  abertas.set(qual, f);
  return f;
}

/** Texto vira traçado: o servidor de build pode não ter fonte nenhuma. */
export async function tracado(texto: string, tamanho: number, qual: keyof typeof FONTES = 'texto') {
  const fonte = await abrir(qual);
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

/** Quebra o texto em linhas que cabem na largura. */
export async function emLinhas(texto: string, tamanho: number, largura: number, qual: keyof typeof FONTES = 'texto') {
  const linhas: string[] = [];
  for (const palavra of texto.split(' ')) {
    const junta = linhas.length ? `${linhas.at(-1)} ${palavra}` : palavra;
    if (linhas.length && (await tracado(junta, tamanho, qual)).largura <= largura) linhas[linhas.length - 1] = junta;
    else linhas.push(palavra);
  }
  return Promise.all(linhas.map((l) => tracado(l, tamanho, qual)));
}
