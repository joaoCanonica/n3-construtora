export type ItemNav = { rotulo: string; href: string };

const itens: ItemNav[] = [
  { rotulo: 'Casablanca', href: '/casablanca' },
  { rotulo: 'A obra', href: '/obra' },
  { rotulo: 'Fazer a conta', href: '/faca-a-conta' },
  { rotulo: 'Corretores', href: '/corretores' },
];

const paginas = Object.keys(import.meta.glob('/src/pages/**/*.astro'));

export const todosOsItens = itens;

/** A página já existe? Link para ela só aparece quando sim. */
export const paginaPronta = (href: string): boolean =>
  paginas.some((p) => p === `/src/pages${href}.astro` || p === `/src/pages${href}/index.astro`);

/** Só entra no menu a página que já existe. Criou o arquivo, o link aparece. */
export const itensProntos = itens.filter(({ href }) => paginaPronta(href));
