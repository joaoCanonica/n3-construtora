import type { APIRoute, GetStaticPaths } from 'astro';
import { getEntry } from 'astro:content';
import { publico } from '../../config/campo.ts';
import { empresa } from '../../config/empresa.ts';
import { kit } from '../../config/kit.ts';
import { corDoTopo } from '../../lib/cor.ts';
import { AVISO_RENDER, midia } from '../../lib/midia.ts';
import { comTarja } from '../../lib/tarja.ts';

export const getStaticPaths: GetStaticPaths = () => kit.map((i) => ({ params: { arquivo: i.slug }, props: { arquivo: i.arquivo } }));

export const GET: APIRoute = async ({ props }) => {
  const arquivo = String(props['arquivo']);
  const casablanca = await getEntry('empreendimentos', 'casablanca');
  const d = casablanca?.data;
  const [numero, cartorio] = [publico(d?.registroIncorporacao), publico(d?.cartorio)];
  const linhas = [
    `${midia(arquivo).ilustrativa ? `${AVISO_RENDER}. ` : ''}${d?.nome}, ${publico(d?.cidade)}/SC. ${empresa.nome}.`,
    // Lei 4.591/64, art. 32, § 3º: o registro acompanha o anúncio, e esta imagem vira anúncio.
    numero && cartorio ? `Registro de incorporação ${numero}, ${cartorio}.` : 'Registro de incorporação a informar. Não divulgar.',
  ];
  const jpg = await comTarja(arquivo, linhas, { fundo: corDoTopo('papel'), texto: corDoTopo('noite') });
  return new Response(new Uint8Array(jpg), { headers: { 'content-type': 'image/jpeg' } });
};
