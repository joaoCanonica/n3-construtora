import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { aviso, bloqueante, confirmado, publico } from '../src/config/campo.ts';
import { dados } from '../src/config/dados.ts';
import { empreendimentos } from '../src/config/empreendimentos.ts';
import { empreendimento } from '../src/config/esquema.ts';
import { ehPrevia } from '../src/lib/ambiente.ts';
import { linkWhatsApp } from '../src/lib/contato.ts';
import { itemNovo, problemaDaMidia, sincronizar } from '../src/lib/manifesto.ts';
import { manifesto, midia } from '../src/lib/midia.ts';
import { reunir } from '../src/lib/pendencias.ts';

const achar = (id: string) => {
  const e = empreendimentos.find((x) => x.id === id);
  if (!e) throw new Error(id);
  return e;
};

describe('campo', () => {
  it('só publica o que está confirmado', () => {
    expect(publico(confirmado(26, 'x'))).toBe(26);
    expect(publico(aviso(18, 'x'))).toBeNull();
    expect(publico(bloqueante('2027-09', 'x'))).toBeNull();
    expect(publico(undefined)).toBeNull();
  });
});

describe('empreendimentos', () => {
  it('todos passam no esquema', () => {
    for (const e of empreendimentos) expect(empreendimento.safeParse(e).error).toBeUndefined();
  });

  it('Casablanca está em obra, com 26 lofts e entrega em setembro de 2027', () => {
    const c = achar('casablanca');
    expect(publico(c.situacao)).toBe('em-obra');
    expect(publico(c.unidades)).toBe(26);
    expect(publico(c.previsaoEntrega)).toBe('2027-09');
  });

  it('obra não entregue exige registro e cartório, e eles não podem ser só aviso', () => {
    const { registroIncorporacao, ...sem } = achar('casablanca');
    expect(registroIncorporacao).toBeDefined();
    expect(empreendimento.safeParse(sem).success).toBe(false);
    const fraco = { ...sem, registroIncorporacao: aviso<string>(null, 'x') };
    expect(empreendimento.safeParse(fraco).success).toBe(false);
  });

  it('confirmado vazio ou sem fonte não passa', () => {
    const m = achar('merlot');
    expect(empreendimento.safeParse({ ...m, unidades: { v: null, s: 'confirmado', fonte: 'x' } }).success).toBe(false);
    expect(empreendimento.safeParse({ ...m, unidades: { v: 18, s: 'confirmado', fonte: ' ' } }).success).toBe(false);
  });

  it('toda mídia citada pode ser publicada', () => {
    for (const e of empreendimentos) {
      for (const a of [e.capa, ...(e.galeria ?? []).map((g) => g.arquivo), ...(e.plantas ?? []).map((p) => p.v?.arquivo)]) if (a) expect(() => midia(a)).not.toThrow();
    }
  });
});

describe('pendências', () => {
  it('lista exatamente os bloqueantes conhecidos', () => {
    const lista = reunir({ ...dados, midia: manifesto });
    expect(lista.filter((p) => p.s === 'bloqueante').map((p) => p.onde)).toEqual([
      'perguntas.afetacao.casablanca',
      'perguntas.vaga.casablanca',
      'perguntas.temporada.casablanca',
      'perguntas.conserto.casablanca',
      'privacidade.guarda',
      'casablanca.registroIncorporacao',
      'casablanca.cartorio',
    ]);
  });
});

describe('mídia', () => {
  it('arquivo novo entra travado e o que já existe é preservado', () => {
    const [antigo] = manifesto;
    if (!antigo) throw new Error('manifesto vazio');
    const itens = sincronizar([antigo], ['public/novo.mp4', antigo.arquivo]);
    expect(itens).toContainEqual(antigo);
    expect(problemaDaMidia(itemNovo('public/novo.mp4'))).toMatch(/autorização/);
  });

  it('render e planta levam aviso de imagem ilustrativa', () => {
    for (const i of manifesto) {
      if (/\/(casablanca|cartier|plantas)\//.test(i.arquivo)) expect(i.ilustrativa, i.arquivo).toBe(true);
    }
  });
});

describe('ambiente', () => {
  it('fora da produção, a prévia é pedida', () => {
    expect(ehPrevia({})).toBe(false);
    expect(ehPrevia({ N3_PREVIA: '1' })).toBe(true);
    expect(ehPrevia({ VERCEL_ENV: 'preview' })).toBe(true);
  });

  it('produção é provisória só com resposta faltando e sem domínio próprio', () => {
    const env = { VERCEL_ENV: 'production', N3_PREVIA: '1' };
    expect(ehPrevia(env, { dominio: null, bloqueado: true })).toBe(true);
    expect(ehPrevia(env, { dominio: 'https://n3.test', bloqueado: true })).toBe(false);
    expect(ehPrevia(env, { dominio: null, bloqueado: false })).toBe(false);
  });
});

it('link de WhatsApp vai para o comercial, com a mensagem do contexto', () => {
  const url = new URL(linkWhatsApp({ tipo: 'unidade', empreendimento: 'Residencial Casablanca', codigo: '204' }));
  expect(url.origin + url.pathname).toBe('https://wa.me/5547988306000');
  expect(url.searchParams.get('text')).toContain('unidade 204 do Residencial Casablanca');
});

it('CLAUDE.md e AGENTS.md são iguais', () => {
  expect(readFileSync('CLAUDE.md', 'utf8')).toBe(readFileSync('AGENTS.md', 'utf8'));
});
