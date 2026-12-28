import { aviso } from './campo.ts';
import { empreendimentos } from './empreendimentos.ts';

/** Endereço do memorial descritivo, quando a N3 mandar o arquivo. */
export const memorial = aviso<string>(null, 'A N3 ainda não mandou o memorial descritivo. Sem ele, a página pede pelo WhatsApp');

export type ItemDoKit = { slug: string; titulo: string; arquivo: string };

const c = empreendimentos.find((e) => e.id === 'casablanca');
if (!c) throw new Error('Casablanca não está em src/config/empreendimentos.ts');

const slug = (t: string) =>
  t
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

/** Os mesmos arquivos da página do Casablanca. src/pages/kit grava o aviso e o registro dentro de cada imagem. */
export const kit: ItemDoKit[] = [
  ...(c.plantas ?? []).flatMap((p) => (p.s === 'confirmado' && p.v ? [{ titulo: 'Planta com medidas', arquivo: p.v.arquivo }] : [])),
  ...(c.capa ? [{ titulo: 'O prédio visto da esquina', arquivo: c.capa }] : []),
  ...(c.galeria ?? []).map((g) => ({ titulo: g.legenda, arquivo: g.arquivo })),
].map((i) => ({ ...i, slug: `casablanca-${slug(i.titulo)}` }));
