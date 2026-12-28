import { aviso, bloqueante, confirmado } from './campo.ts';
import type { EntradaEmpreendimento } from './esquema.ts';

const INVESTIGACAO = 'Publicações da N3 no Instagram, reunidas em docs/N3_INVESTIGACAO_CLIENTE.md';
const FALTA_N3 = 'A N3 precisa informar';
const PEDIDO = 'Veio no pedido, sem fonte aberta. Confirmar com a N3';

/**
 * Prédios fora do lançamento, por falta de resposta da N3. Nada daqui vai para o site nem trava o build.
 * Para o Cartier voltar:
 * 1. Preencher os campos e mudar para confirmado, com a fonte.
 * 2. Mover o item para src/config/empreendimentos.ts.
 * 3. Criar src/pages/cartier.astro, igual à do Casablanca, com rota="/cartier".
 * 4. Pôr '/cartier' em src/lib/paginas.ts, com a fachada-lateral.webp.
 * /fatos, llms.txt e sitemap se atualizam sozinhos.
 */
export const guardados: EntradaEmpreendimento[] = [
  {
    id: 'cartier',
    nome: 'Residencial Cartier',
    cidade: confirmado('Tijucas', INVESTIGACAO),
    bairro: confirmado('Areias', INVESTIGACAO),
    situacao: bloqueante(null, 'Anunciado como lançamento em 15/10/2026, mas o Google responde que foi entregue'),
    unidades: bloqueante(null, FALTA_N3),
    areaMin: aviso(31.3, PEDIDO),
    areaMax: aviso(40.53, PEDIDO),
    registroIncorporacao: bloqueante(null, `${FALTA_N3}. Exigido pela Lei 4.591/64, art. 32, § 3º`),
    cartorio: bloqueante(null, `${FALTA_N3}. Exigido pela Lei 4.591/64, art. 32, § 3º`),
    previsaoEntrega: bloqueante(null, 'Uma arte da N3 traz "SET 2027". Falta a confirmação'),
    capa: 'src/assets/cartier/fachada-lateral.webp',
    galeria: [
      { arquivo: 'src/assets/cartier/fachada-frontal.webp', legenda: 'Fachada' },
      { arquivo: 'src/assets/cartier/aerea.webp', legenda: 'Vista de cima' },
    ],
    localizacao: confirmado('Bairro Areias, em Tijucas.', INVESTIGACAO),
  },
];
