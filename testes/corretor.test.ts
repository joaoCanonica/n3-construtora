import { describe, expect, it, vi } from 'vitest';
import { kit } from '../src/config/kit.ts';
import { lerCadastro, resumoDoCadastro, telefone } from '../src/lib/cadastro.ts';
import { linkWhatsApp } from '../src/lib/contato.ts';
import { enviarCadastro } from '../src/lib/email.ts';
import { comIndicacao, limparNome, linkDoCorretor } from '../src/lib/indicacao.ts';
import { criarLimite } from '../src/lib/limite.ts';
import { midia } from '../src/lib/midia.ts';

const bom = { nome: 'Ana d’Ávila', creci: '12345-F', imobiliaria: '', whatsapp: '+55 47 98830-6000', consentimento: 'sim' };
const form = (troca: Record<string, string> = {}) => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ ...bom, ...troca })) f.set(k, v);
  return f;
};

describe('cadastro', () => {
  it('aceita um cadastro completo e arruma o telefone', () => {
    const { cadastro, erros } = lerCadastro(form());
    expect(erros).toEqual({});
    expect(cadastro).toEqual({ nome: 'Ana d’Ávila', creci: '12345-F', imobiliaria: '', whatsapp: '(47) 98830-6000' });
  });

  it.each([
    ['nome', 'http://x.com'],
    ['nome', ''],
    ['creci', 'abc'],
    ['imobiliaria', 'compre em www.x.com'],
    ['whatsapp', '98830-6000'],
    ['consentimento', ''],
  ])('recusa %s "%s" e devolve o que foi escrito', (campo, valor) => {
    const { cadastro, erros, valores } = lerCadastro(form({ [campo]: valor }));
    expect(cadastro).toBeNull();
    expect(Object.keys(erros)).toEqual([campo]);
    expect(valores.creci).toBe(campo === 'creci' ? valor : bom.creci);
  });

  it('formulário vazio não quebra', () => {
    expect(Object.keys(lerCadastro(new FormData()).erros)).toHaveLength(4);
  });

  it('telefone fixo e celular', () => {
    expect(telefone('4732630000')).toBe('(47) 3263-0000');
    expect(telefone('99999 1234')).toBeNull();
    expect(telefone('(55) 99999-1234')).toBe('(55) 99999-1234');
  });
});

describe('e-mail', () => {
  const c = lerCadastro(form()).cadastro!;

  it('leva os dados e a autorização, sem quebra de linha no assunto', async () => {
    const buscar = vi.fn(async (_url: unknown, _init?: RequestInit) => new Response('{}'));
    expect(await enviarCadastro(c, { chave: 'k', para: 'a@b.c', buscar })).toBe(true);
    const corpo = JSON.parse(String(buscar.mock.calls[0]?.[1]?.body));
    expect(corpo.to).toEqual(['a@b.c']);
    expect(corpo.subject).not.toMatch(/[\r\n]/);
    expect(corpo.text).toContain(resumoDoCadastro(c));
    expect(corpo.text).toContain('Autorizo');
  });

  it('falha não derruba o cadastro nem escreve dado pessoal no log', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await enviarCadastro(c, { chave: undefined, para: 'a@b.c' })).toBe(false);
    expect(await enviarCadastro(c, { chave: 'k', para: 'a@b.c', buscar: async () => new Response('', { status: 500 }) })).toBe(false);
    expect(await enviarCadastro(c, { chave: 'k', para: 'a@b.c', buscar: () => Promise.reject(new Error(c.nome)) })).toBe(false);
    expect(log).toHaveBeenCalledTimes(3);
    expect(JSON.stringify(log.mock.calls)).not.toContain('Ávila');
    log.mockRestore();
  });
});

describe('limite', () => {
  it('barra o excesso, separa os acessos e libera depois da janela', () => {
    const livre = criarLimite({ max: 2, janelaMs: 1000 });
    expect([livre('a', 0), livre('a', 1), livre('a', 2), livre('b', 2)]).toEqual([true, true, false, true]);
    expect(livre('a', 1002)).toBe(true);
  });
});

describe('indicação', () => {
  it('entra uma vez só no fim da mensagem', () => {
    const uma = comIndicacao(linkWhatsApp(), 'José & Cia'.replace(' & Cia', ''));
    expect(new URL(uma).searchParams.get('text')).toMatch(/conversar\.\n\nIndicado por: José\.$/);
    expect(comIndicacao(uma, 'José')).toBe(uma);
    expect(comIndicacao('https://exemplo.com/?text=a', 'José')).toBe('https://exemplo.com/?text=a');
  });

  it('o endereço não injeta link nem código na mensagem', () => {
    for (const ruim of ['<b>x</b>', 'http://x.com', 'a', '', 'x'.repeat(61), '47 98830']) expect(limparNome(ruim)).toBeNull();
    expect(limparNome('  Maria   da Silva ')).toBe('Maria da Silva');
  });

  it('o link vai e volta', () => {
    const u = new URL(linkDoCorretor('https://n3.test', 'João Água'));
    expect(u.pathname).toBe('/casablanca');
    expect(limparNome(u.searchParams.get('c'))).toBe('João Água');
  });
});

it('todo arquivo do kit pode ser publicado e tem nome próprio', () => {
  expect(new Set(kit.map((i) => i.slug)).size).toBe(kit.length);
  for (const i of kit) expect(() => midia(i.arquivo)).not.toThrow();
});
