import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { JANELA } from '../src/components/Cabe/fachada.ts';
import { empreendimentos } from '../src/config/empreendimentos.ts';
import { unidade } from '../src/config/esquema.ts';
import { fachadas } from '../src/config/fachadas.ts';
import { unidades } from '../src/config/unidades.ts';
import { conferirUnidades, faixasDeArea, montarEspelho } from '../src/lib/espelho.ts';
import { guardados } from '../src/config/guardados.ts';
import { temBloqueante } from '../src/lib/pendencias.ts';
import { unidadesExemplo } from '../src/sistema/unidades-exemplo.ts';

const { janelas } = fachadas['casablanca']!;
const exemplo = unidadesExemplo.map((u) => ({ ...u, empreendimento: 'casablanca' }));

describe('espelho', () => {
  it('a tabela publicada não tem erro', () => {
    expect(conferirUnidades(unidades, empreendimentos)).toEqual([]);
  });

  it('a fachada tem 18 janelas, e a da abertura é uma delas', () => {
    expect(new Set(janelas.map((j) => j.id)).size).toBe(18);
    expect(janelas).toContainEqual(expect.objectContaining(JANELA));
  });

  it('todas as unidades aparecem uma vez: 18 na frente e 8 atrás', () => {
    for (const u of unidadesExemplo) expect(unidade.safeParse(u).error).toBeUndefined();
    const linhas = montarEspelho(unidadesExemplo, janelas);
    expect(new Set(linhas.map((l) => l.ancora)).size).toBe(26);
    expect(linhas.filter((l) => l.vista === 'Frente')).toHaveLength(18);
  });

  it('acusa código, janela e planta errados, e tabela incompleta', () => {
    expect(conferirUnidades(exemplo, empreendimentos)).toEqual([]);
    const [a, b, ...resto] = exemplo;
    const ruim = [a!, { ...b!, codigo: a!.codigo, janelaId: a!.janelaId, plantaId: 'nada' }, ...resto];
    expect(conferirUnidades(ruim, empreendimentos)).toHaveLength(3);
    expect(conferirUnidades(resto, empreendimentos)[0]).toMatch(/24 unidades e o prédio tem 26/);
    expect(conferirUnidades([{ ...a!, janelaId: 'telhado' }], empreendimentos)[0]).toMatch(/telhado/);
  });

  it('o filtro de metragem só oferece valor que muda o resultado', () => {
    expect(faixasDeArea(montarEspelho(unidadesExemplo, janelas))).toEqual([32, 34, 38]);
  });

  it('nenhuma página usa as unidades de exemplo', () => {
    for (const a of globSync('src/{pages,components,layouts,lib,config}/**/*.{astro,ts}')) {
      expect(readFileSync(a, 'utf8'), a).not.toContain('unidades-exemplo');
    }
  });
});

it('prédio com bloqueante fica com noindex, prédio sem bloqueante não', () => {
  expect(temBloqueante(guardados.find((e) => e.id === 'cartier'))).toBe(true);
  expect(temBloqueante(empreendimentos.find((e) => e.id === 'merlot'))).toBe(false);
});
