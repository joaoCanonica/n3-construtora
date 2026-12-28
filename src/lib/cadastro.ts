import { limparNome } from './indicacao.ts';

export type Cadastro = { nome: string; creci: string; imobiliaria: string; whatsapp: string };
export type CampoDoCadastro = keyof Cadastro | 'consentimento';
export type Valores = Partial<Record<CampoDoCadastro, string>>;
export type Erros = Partial<Record<CampoDoCadastro, string>>;

/** Campo escondido. Gente não vê; robô preenche. */
export const ARMADILHA = 'site';

export const CONSENTIMENTO =
  'Autorizo a N3 a usar estes dados para falar comigo sobre os empreendimentos e mandar o material. Posso pedir para apagar quando quiser.';

const texto = (f: FormData, campo: string): string => {
  const v = f.get(campo);
  return typeof v === 'string' ? v.replace(/[\s\p{Cc}]+/gu, ' ').trim().slice(0, 200) : '';
};

/** "(47) 98830-6000" e "+55 47 98830-6000" viram "(47) 98830-6000". */
export function telefone(bruto: string): string | null {
  const n = bruto.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  const [, ddd, inicio, fim] = n.match(/^([1-9][1-9])(9?\d{4})(\d{4})$/) ?? [];
  return ddd ? `(${ddd}) ${inicio}-${fim}` : null;
}

export function lerCadastro(f: FormData): { valores: Valores; erros: Erros; cadastro: Cadastro | null } {
  const valores: Valores = {
    nome: texto(f, 'nome'),
    creci: texto(f, 'creci'),
    imobiliaria: texto(f, 'imobiliaria'),
    whatsapp: texto(f, 'whatsapp'),
    consentimento: texto(f, 'consentimento'),
  };
  const nome = limparNome(valores.nome);
  const whatsapp = telefone(valores.whatsapp ?? '');
  const creci = valores.creci ?? '';
  const imobiliaria = valores.imobiliaria ?? '';

  const erros: Erros = {
    ...(!nome && { nome: 'Escreva seu nome, só com letras.' }),
    ...(!/^(?=.*\d{3})[\p{L}\d\s./-]{3,25}$/u.test(creci) && { creci: 'Escreva o número do CRECI, como 12345-F.' }),
    ...((imobiliaria.length > 80 || /https?:|www\./i.test(imobiliaria)) && { imobiliaria: 'Escreva só o nome da imobiliária.' }),
    ...(!whatsapp && { whatsapp: 'Escreva o WhatsApp com DDD, como (47) 99999-9999.' }),
    ...(valores.consentimento !== 'sim' && { consentimento: 'Precisamos da sua autorização para guardar estes dados.' }),
  };
  const cadastro = nome && whatsapp && !Object.keys(erros).length ? { nome, creci, imobiliaria, whatsapp } : null;
  return { valores, erros, cadastro };
}

/** O mesmo resumo vai para o WhatsApp e para o e-mail. */
export const resumoDoCadastro = (c: Cadastro): string =>
  [`Nome: ${c.nome}`, `CRECI: ${c.creci}`, `Imobiliária: ${c.imobiliaria || 'autônomo'}`, `WhatsApp: ${c.whatsapp}`].join('\n');
