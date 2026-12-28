import type { APIRoute, GetStaticPaths } from 'astro';
import { publico } from '../../config/campo.ts';
import { empreendimentos } from '../../config/empreendimentos.ts';
import { cartao } from '../../lib/cartao.ts';
import { dePagina, rotas, type Rota } from '../../lib/paginas.ts';

export const getStaticPaths: GetStaticPaths = () =>
  rotas.map((rota) => ({ params: { pagina: rota === '/' ? 'inicio' : rota.slice(1) }, props: { rota } }));

export const GET: APIRoute = async ({ props }) => {
  const rota = props['rota'] as Rota;
  const p = dePagina(rota);
  // Lei 4.591/64, art. 32, § 3º: a imagem circula como anúncio, então leva o registro do prédio que mostra.
  const predio = empreendimentos.find((e) => p.fachada.includes(`/${e.id}/`));
  const [numero, cartorio] = [publico(predio?.registroIncorporacao), publico(predio?.cartorio)];
  const jpg = await cartao(p, numero && cartorio ? `${predio?.nome}, registro de incorporação ${numero}, ${cartorio}.` : null);
  return new Response(new Uint8Array(jpg), { headers: { 'content-type': 'image/jpeg' } });
};
