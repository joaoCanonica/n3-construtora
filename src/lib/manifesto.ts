import { z } from 'astro/zod';

export const itemMidia = z.object({
  arquivo: z.string().min(1),
  origem: z.string(),
  pessoaIdentificavel: z.boolean(),
  autorizacao: z.boolean(),
  alt: z.string(),
  ilustrativa: z.boolean(),
});
export const manifestoMidia = z.array(itemMidia);
export type ItemMidia = z.infer<typeof itemMidia>;

/** Arquivo novo entra travado: só libera depois que alguém olhar e preencher. */
export const itemNovo = (arquivo: string): ItemMidia => ({
  arquivo,
  origem: '',
  pessoaIdentificavel: true,
  autorizacao: false,
  alt: '',
  ilustrativa: false,
});

export function sincronizar(atual: ItemMidia[], arquivos: string[]): ItemMidia[] {
  const porArquivo = new Map(atual.map((i) => [i.arquivo, i]));
  return [...arquivos].sort().map((a) => porArquivo.get(a) ?? itemNovo(a));
}

export function problemaDaMidia(i: ItemMidia): string | null {
  if (i.pessoaIdentificavel && !i.autorizacao) return 'Pessoa identificável sem autorização de imagem';
  if (!i.alt.trim()) return 'Sem texto alternativo';
  if (!i.origem.trim()) return 'Sem origem';
  return null;
}
