import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dataCurta, dataPorExtenso, formatar } from '../src/lib/formato.ts';

const TOKENS = 'src/styles/tokens.css';
/** Cor de objeto do loft (madeira, tecido, luz), não de interface. */
const CENA_3D = /Cabe\/(materiais|montagem|luz|cena)\.ts$/;
const css = readFileSync(TOKENS, 'utf8');
const cores = new Map([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2]!]));

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

function hora(nome: string) {
  const bloco = css.split(`[data-hora='${nome}'] {`)[1]?.split('}')[0] ?? '';
  const papeis = new Map([...bloco.matchAll(/--([\w-]+):\s*var\(--([\w-]+)\)/g)].map((m) => [m[1], m[2]]));
  return (papel: string) => {
    const cor = cores.get(papeis.get(papel) ?? '');
    if (!cor) throw new Error(`${nome}: ${papel} sem cor`);
    return cor;
  };
}

describe('cores', () => {
  it.each(['manha', 'dia', 'tarde', 'noite', 'papel', 'ouro'])('%s passa em AA para texto pequeno', (nome) => {
    const cor = hora(nome);
    for (const papel of ['texto', 'secundario', 'destaque']) {
      expect(contraste(cor(papel), cor('fundo')), papel).toBeGreaterThanOrEqual(4.5);
    }
    expect(contraste(cor('botao-texto'), cor('botao-fundo')), 'botão').toBeGreaterThanOrEqual(4.5);
  });

  it('nenhuma cor fora de tokens.css', () => {
    const arquivos = globSync('src/**/*.{astro,css,ts}').map((a) => a.replaceAll('\\', '/')).filter((a) => a !== TOKENS && !CENA_3D.test(a));
    expect(arquivos.length).toBeGreaterThan(10);
    for (const a of arquivos) {
      const achadas = readFileSync(a, 'utf8').match(/#[0-9a-f]{3,8}\b(?=[\s;,)'"])|\b(?:rgba?|hsla?|oklch)\((?!\$\{)|:\s*(?:white|black)\b/gi);
      expect(achadas, a).toBeNull();
    }
  });
});

describe('formato', () => {
  it('escreve moeda, meses e percentual em pt-BR', () => {
    expect(formatar(270000, 'moeda').replace(/\s/g, ' ')).toBe('R$ 270.000');
    expect(formatar(1, 'meses')).toBe('1 mês');
    expect(formatar(1.5, 'meses')).toBe('1,5 mês');
    expect(formatar(2, 'meses')).toBe('2 meses');
    expect(formatar(6.4, 'percentual')).toBe('6,4%');
  });

  it('só mostra o dia quando ele tem fonte', () => {
    expect(dataPorExtenso('2025-04-28')).toBe('28 de abril de 2025');
    expect(dataPorExtenso('2027-09')).toBe('setembro de 2027');
    expect(dataCurta('2027-09')).toBe('09/27');
  });
});

describe('global.css', () => {
  it('os @import vêm antes de qualquer regra, senão o navegador ignora os tokens', () => {
    const css = readFileSync('src/styles/global.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css.trimStart().startsWith('@import')).toBe(true);
    expect(css.lastIndexOf('@import')).toBeLessThan(css.indexOf('{'));
  });
});
