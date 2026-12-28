import { globSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { publico } from '../src/config/campo.ts';
import { empreendimentos } from '../src/config/empreendimentos.ts';
import { empreendimento } from '../src/config/esquema.ts';
import { guardados } from '../src/config/guardados.ts';
import { empresa } from '../src/config/empresa.ts';
import { enderecoDoSite } from '../src/lib/ambiente.ts';
import { daEmpresa, doPredio, emJson, perguntasFrequentes, trilha } from '../src/lib/dados-estruturados.ts';
import { gruposDeFatos, situacaoDe } from '../src/lib/fatos.ts';
import { dePagina, rotas, rotasPublicas } from '../src/lib/paginas.ts';

const site = new URL('https://n3.test');
const predio = (id: string) => empreendimentos.find((e) => e.id === id)!;
const todosOsFatos = gruposDeFatos.flatMap((g) => g.itens.map((f) => `${f.pergunta} ${f.resposta}`)).join('\n');

describe('páginas', () => {
  it('toda página do site está na lista, e a lista não inventa página', () => {
    const arquivos = globSync('src/pages/**/*.astro')
      .map((a) => a.replace(/^src\/pages/, '').replace(/(\/index)?\.astro$/, '') || '/')
      .filter((r) => r !== '/corretores/enviar');
    expect([...rotas].sort()).toEqual(arquivos.sort());
  });

  it('título e descrição cabem no resultado do Google e não se repetem', () => {
    const todas = rotas.map(dePagina);
    expect(new Set(todas.map((p) => p.titulo)).size).toBe(todas.length);
    expect(new Set(todas.map((p) => p.descricao)).size).toBe(todas.length);
    for (const p of todas) {
      expect(p.titulo.length, p.titulo).toBeLessThanOrEqual(55);
      expect(p.descricao.length, p.descricao).toBeLessThanOrEqual(175);
      expect(p.descricao + p.titulo + p.cartao).not.toMatch(/null|undefined/);
    }
  });

  it('cada intenção de busca tem a sua página', () => {
    expect(dePagina('/').titulo).toMatch(/Loft em Tijucas/);
    expect(dePagina('/casablanca').titulo).toMatch(/apartamento de 1 quarto em Tijucas/);
    expect(dePagina('/faca-a-conta').titulo).toMatch(/Investir em Tijucas/);
    expect(dePagina('/a-n3').titulo).toMatch(/Construtora em Tijucas/);
  });

  it('o que está guardado não aparece em lugar nenhum, mas continua válido', () => {
    for (const g of guardados) {
      expect(empreendimento.safeParse(g).success).toBe(true);
      expect(empreendimentos.map((e) => e.id)).not.toContain(g.id);
      expect(rotas).not.toContain(`/${g.id}`);
      expect(situacaoDe(g)).toBeNull();
    }
    expect(rotasPublicas).toContain('/casablanca');
  });
});

describe('fatos', () => {
  it('corrigem o que circula: Casablanca em obra, Merlot entregue', () => {
    expect(situacaoDe(predio('casablanca'))?.resposta).toBe(
      'Não. O Residencial Casablanca, no bairro Universitário, em Tijucas, está em obra. A entrega está prevista para setembro de 2027. São 26 lofts, de 31 a 38 m².',
    );
    expect(situacaoDe(predio('merlot'))?.resposta).toMatch(/^Sim\. .*entregue em setembro de 2024\.$/);
  });

  it('nada sobre o Cartier enquanto ele estiver guardado', () => {
    expect(todosOsFatos).not.toMatch(/Cartier|null|undefined/);
  });

  it('todo prédio citado tem o post da N3 ou nenhum link, nunca um link quebrado', () => {
    for (const f of gruposDeFatos.flatMap((g) => g.itens)) if (f.fonte) expect(f.fonte.url).toMatch(/^https:\/\/\S+$/);
    expect(situacaoDe(predio('casablanca'))?.fonte?.url).toBe('https://www.instagram.com/p/Dfp9oJaz2gG/');
  });
});

describe('dados estruturados', () => {
  const n3 = JSON.stringify(daEmpresa(site));

  it('empresa sem nota e sem data de fundação', () => {
    expect(n3).not.toMatch(/rating|review|founding/i);
    expect(n3).toContain('"telephone":"+5547988306000"');
  });

  it('o horário para o Google é o mesmo escrito no site', () => {
    const semana = publico(empresa.expediente)!;
    expect(publico(empresa.horario)).toBe('Segunda a sexta, das 9h às 17h30');
    expect([semana.dias.length, semana.abre, semana.fecha]).toEqual([5, '09:00', '17:30']);
  });

  it('prédio leva só o que está confirmado', () => {
    const c = doPredio(predio('casablanca'), 'x', site, '/casablanca');
    expect(c['numberOfAccommodationUnits']).toEqual({ '@type': 'QuantitativeValue', value: 26 });
    expect(JSON.stringify(c)).not.toContain('1450');
    expect(JSON.stringify(doPredio(predio('merlot'), 'x', site))).not.toContain('18');
  });

  it('trilha e texto que não fecha o script', () => {
    expect(trilha('/', site)).toBeNull();
    expect(JSON.stringify(trilha('/obra', site))).toContain('https://n3.test/obra');
    expect(emJson([perguntasFrequentes([{ pergunta: '</script>', resposta: 'a' }])])).not.toContain('</script>');
  });
});

it('endereço do site: domínio da N3 primeiro, depois a Vercel', () => {
  const env = { VERCEL_ENV: 'production', VERCEL_PROJECT_PRODUCTION_URL: 'n3.vercel.app', VERCEL_URL: 'x.vercel.app' };
  expect(enderecoDoSite('https://n3.test', env)).toBe('https://n3.test');
  expect(enderecoDoSite(null, env)).toBe('https://n3.vercel.app');
  expect(enderecoDoSite(null, { ...env, VERCEL_ENV: 'preview' })).toBe('https://x.vercel.app');
  expect(enderecoDoSite(null, {})).toBeUndefined();
});
