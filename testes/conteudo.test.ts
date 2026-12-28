import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { publico } from '../src/config/campo.ts';
import { cidade } from '../src/config/cidade.ts';
import { dados } from '../src/config/dados.ts';
import { empreendimentos } from '../src/config/empreendimentos.ts';
import { etapas } from '../src/config/obra.ts';
import { perguntas, registro } from '../src/config/perguntas.ts';
import { midia } from '../src/lib/midia.ts';

const marcos = globSync('src/config/diario/*/*.md').map((a) => {
  const texto = readFileSync(a, 'utf8');
  const ler = (chave: string) => texto.match(new RegExp(`^${chave}: '?([^'\\n]+)`, 'm'))?.[1];
  return { a, ler, corpo: texto.split('---')[2]?.trim() };
});

describe('diário', () => {
  it('cada marco está na pasta de um prédio, com texto, post e mídia liberada', () => {
    expect(marcos.length).toBeGreaterThanOrEqual(9);
    for (const { a, ler, corpo } of marcos) {
      expect(empreendimentos.map((e) => e.id), a).toContain(a.split('/').at(-2));
      expect(corpo, a).toBeTruthy();
      expect(ler('post'), a).toBeTruthy();
      expect(a.split('/').at(-1), 'o nome do arquivo começa pela data').toMatch(new RegExp(`^${ler('data')}-`));
      for (const m of [ler('imagem'), ler('video')]) if (m) expect(() => midia(m)).not.toThrow();
    }
  });

  it('a entrega prevista no diário é a mesma do empreendimento', () => {
    const previsto = marcos.find((m) => m.a.includes('casablanca') && m.ler('previsto') === 'true');
    const c = empreendimentos.find((e) => e.id === 'casablanca');
    expect(previsto?.ler('data')).toBe(publico(c?.previsaoEntrega));
  });

  it('as etapas não usam percentual', () => {
    expect(JSON.stringify(etapas)).not.toContain('%');
  });
});

describe('fontes', () => {
  it('toda pergunta e todo número da cidade têm link de fonte', () => {
    const listas = [
      registro.fontes,
      ...Object.values(perguntas).map((p) => p.fontes),
      ...cidade.populacao.map((p) => (p.v ? [p.v.fonte] : [])),
      ...cidade.ensino.map((e) => e.v?.fontes ?? []),
    ];
    for (const l of listas) {
      expect(l.length).toBeGreaterThan(0);
      for (const f of l) expect(f.url).toMatch(/^https:\/\//);
    }
  });

  it('a população é a do IBGE', () => {
    expect(cidade.populacao.map((p) => publico(p)?.pessoas)).toEqual([30960, 51592, 58695]);
  });

  it('a trava do build confere todos os grupos de config', () => {
    expect(Object.keys(dados)).toEqual(expect.arrayContaining(['empresa', 'empreendimentos', 'perguntas', 'cidade', 'etapas']));
  });
});
