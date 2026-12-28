import { describe, expect, it } from 'vitest';
import { exemplo, faixas } from '../src/config/conta.ts';
import { calcular, deUrl, paraUrl, resumo, textos } from '../src/lib/conta.ts';
import { formatar } from '../src/lib/formato.ts';

describe('conta', () => {
  it('bate com a referência do pacote', () => {
    const r = calcular(exemplo);
    expect(r.ano).toBeCloseTo(17310, 6);
    expect(Math.round(r.mes)).toBe(1443);
    expect(formatar(r.liquido, 'percentual')).toBe('6,4%');
    expect(formatar(r.bruto, 'percentual')).toBe('8,4%');
  });

  it('diz que falta quando a conta não fecha', () => {
    const e = { ...exemplo, aluguel: 1000, mesesVazio: 6, condominio: 800, despesas: 5000 };
    expect(calcular(e).ano).toBe(-4400);
    expect(textos(e).mesRotulo).toMatch(/^faltam por mês/);
    expect(textos(e).mes).not.toContain('-');
  });

  it('entrada e parcela não mudam a sobra nem o percentual', () => {
    const e = { ...exemplo, entrada: 70_000, parcela: 2_000 };
    const [a, b] = [calcular(exemplo), calcular(e)];
    expect([b.mes, b.liquido]).toEqual([a.mes, a.liquido]);
    expect(b.faltaPagar).toBe(200_000);
    expect(b.depoisDaParcela).toBeCloseTo(-557.5, 6);
    expect(textos(e).parcelaRotulo).toContain('sai do seu bolso');
  });

  it('o resumo leva os números da pessoa, e a parcela só se foi usada', () => {
    expect(resumo({ ...exemplo, aluguel: 2100 })).toContain('2.100');
    expect(resumo(exemplo)).not.toMatch(/Parcela|Entrada/);
    expect(resumo({ ...exemplo, parcela: 900 }, 'https://x.test/a')).toMatch(/Parcela por mês[\s\S]*https:\/\/x\.test\/a$/);
  });
});

describe('conta no endereço', () => {
  it('vai e volta igual', () => {
    const e = { ...exemplo, aluguel: 2150, mesesVazio: 0, taxa: 0, entrada: 60_000, parcela: 1200 };
    expect(deUrl(paraUrl(e), exemplo)).toEqual(e);
    expect(deUrl('', exemplo)).toEqual(exemplo);
  });

  it('valor estranho não quebra nem passa do limite', () => {
    const e = deUrl('?valor=99999999&aluguel=abc&mesesVazio=-3&taxa=&condominio=Infinity&despesas=1234&entrada=9e9', exemplo);
    expect(e).toEqual({ ...exemplo, valor: 450_000, mesesVazio: 0, despesas: 1200, entrada: 450_000 });
  });

  it('o exemplo cabe nos limites', () => {
    expect(deUrl(paraUrl(exemplo), { ...exemplo, valor: 0 })).toEqual(exemplo);
    for (const f of Object.values(faixas)) expect(f.max).toBeGreaterThan(f.min);
  });
});
