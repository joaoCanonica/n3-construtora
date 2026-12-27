import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { publico } from '../src/config/campo.ts';
import { exemplo } from '../src/config/conta.ts';
import { historia, porTrasDaParede } from '../src/config/home.ts';
import { calcular, resumo } from '../src/lib/conta.ts';
import { formatar } from '../src/lib/formato.ts';
import { midia } from '../src/lib/midia.ts';

describe('conta', () => {
  it('bate com a referência do pacote', () => {
    const r = calcular(exemplo);
    expect(r.ano).toBeCloseTo(17310, 6);
    expect(Math.round(r.mes)).toBe(1443);
    expect(formatar(r.liquido, 'percentual')).toBe('6,4%');
    expect(formatar(r.bruto, 'percentual')).toBe('8,4%');
  });

  it('mostra prejuízo quando a conta não fecha', () => {
    expect(calcular({ ...exemplo, aluguel: 1000, mesesVazio: 6, condominio: 800, despesas: 5000 }).ano).toBeLessThan(0);
  });

  it('o resumo leva os números da pessoa', () => {
    expect(resumo({ ...exemplo, aluguel: 2100 })).toContain('2.100');
  });
});

describe('home', () => {
  it('os três fatos têm imagem liberada e texto confirmado', () => {
    expect(porTrasDaParede).toHaveLength(3);
    for (const f of porTrasDaParede) {
      expect(publico(f.texto)).toBeTruthy();
      expect(midia(f.imagem).alt).toBeTruthy();
    }
  });

  it('a história está em ordem e só com texto confirmado', () => {
    const anos = historia.map((h) => h.ano);
    expect(anos).toEqual([...anos].sort());
    for (const h of historia) expect(publico(h.texto)).toBeTruthy();
  });

  it('nenhum texto usa expressão proibida', () => {
    const proibido = /garantid|excelência|sonho|40% ao ano|70 mil|100 mil|patrimônio que conta|AggregateRating/i;
    for (const a of ['src/pages/index.astro', 'src/config/home.ts', 'src/config/cabe.ts', 'src/components/home/Conta.astro']) {
      expect(readFileSync(a, 'utf8'), a).not.toMatch(proibido);
    }
  });
});
