import { getCollection, type CollectionEntry } from 'astro:content';

export type Marco = CollectionEntry<'diario'>['data'] & {
  /** Primeiro parágrafo, para a linha do tempo. */
  resumo: string;
  link: string;
  entrada: CollectionEntry<'diario'>;
};

/** Marcos de um prédio, do mais antigo ao mais novo. Rascunho não sai. */
export async function marcosDe(empreendimento: string): Promise<Marco[]> {
  const entradas = await getCollection('diario', (m) => m.id.startsWith(`${empreendimento}/`) && !m.data.rascunho);
  return entradas
    .map((entrada) => ({
      ...entrada.data,
      resumo: (entrada.body ?? '').trim().split(/\n\s*\n/)[0]?.replace(/(\d) (m[²³])/g, '$1\u00a0$2') ?? '',
      link: `https://www.instagram.com/p/${entrada.data.post}/`,
      entrada,
    }))
    .sort((a, b) => a.data.localeCompare(b.data));
}
