export type ItemNav = { rotulo: string; href: string };

const itens: ItemNav[] = [
  { rotulo: 'Casablanca', href: '/casablanca' },
  { rotulo: 'A obra', href: '/obra' },
  { rotulo: 'Fazer a conta', href: '/faca-a-conta' },
  { rotulo: 'Antes de comprar', href: '/antes-de-comprar' },
  { rotulo: 'Corretores', href: '/corretores' },
];

/** Só no rodapé, para o menu do topo não encher. */
const doRodape: ItemNav[] = [
  { rotulo: 'A N3', href: '/a-n3' },
  { rotulo: 'Tijucas', href: '/tijucas' },
  { rotulo: 'A N3 em fatos', href: '/fatos' },
  { rotulo: 'Contato', href: '/contato' },
  { rotulo: 'Privacidade', href: '/privacidade' },
];

const paginas = Object.keys(import.meta.glob('/src/pages/**/*.astro'));

export const todosOsItens = itens;

/** A página já existe? Link para ela só aparece quando sim. */
export const paginaPronta = (href: string): boolean =>
  paginas.some((p) => p === `/src/pages${href}.astro` || p === `/src/pages${href}/index.astro`);

/** Só entra no menu a página que já existe. Criou o arquivo, o link aparece. */
export const itensProntos = itens.filter(({ href }) => paginaPronta(href));
export const itensDoRodape = [...itensProntos, ...doRodape.filter(({ href }) => paginaPronta(href))];
