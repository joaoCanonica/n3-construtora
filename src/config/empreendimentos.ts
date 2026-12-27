import { aviso, bloqueante, confirmado } from './campo.ts';
import type { EntradaEmpreendimento } from './esquema.ts';

const INVESTIGACAO = 'Publicações da N3 no Instagram, reunidas em docs/N3_INVESTIGACAO_CLIENTE.md';
const FALTA_N3 = 'A N3 precisa informar';
const PEDIDO = 'Veio no pedido, sem fonte aberta. Confirmar com a N3';
const post = (codigo: string) => `Instagram da N3, publicação ${codigo}`;

export const empreendimentos: EntradaEmpreendimento[] = [
  {
    id: 'bella-cassia',
    nome: 'Bella Cassia',
    cidade: confirmado('Blumenau', INVESTIGACAO),
    situacao: confirmado('entregue', INVESTIGACAO),
    ano: confirmado(2010, INVESTIGACAO),
    unidades: confirmado(3, INVESTIGACAO),
  },
  {
    id: 'amanda-luiza',
    nome: 'Amanda Luiza',
    cidade: confirmado('Blumenau', INVESTIGACAO),
    situacao: confirmado('entregue', INVESTIGACAO),
    ano: confirmado(2014, INVESTIGACAO),
    unidades: confirmado(5, INVESTIGACAO),
  },
  {
    id: 'tannat',
    nome: 'Tannat',
    cidade: confirmado('Tijucas', INVESTIGACAO),
    situacao: confirmado('entregue', INVESTIGACAO),
    ano: confirmado(2020, INVESTIGACAO),
    unidades: aviso(null, FALTA_N3),
  },
  {
    id: 'carmenere',
    nome: 'Carménère',
    cidade: confirmado('Tijucas', INVESTIGACAO),
    bairro: confirmado('Areias', INVESTIGACAO),
    situacao: confirmado('entregue', INVESTIGACAO),
    ano: aviso(null, 'O story da N3 diz 2021, mas há publicações da obra em 2022. Confirmar o ano da entrega'),
    unidades: aviso(null, FALTA_N3),
  },
  {
    id: 'merlot',
    nome: 'Merlot',
    cidade: confirmado('Tijucas', INVESTIGACAO),
    situacao: confirmado('entregue', post('DAbfUJ4P-YS')),
    ano: confirmado(2024, post('DAbfUJ4P-YS')),
    unidades: aviso(18, PEDIDO),
    marcos: [
      confirmado(
        { data: '2024-09', titulo: 'Entrega das chaves', texto: 'Merlot entregue.' },
        post('DAbfUJ4P-YS'),
      ),
    ],
  },
  {
    id: 'casablanca',
    nome: 'Residencial Casablanca',
    cidade: confirmado('Tijucas', INVESTIGACAO),
    bairro: confirmado('Universitário', INVESTIGACAO),
    endereco: aviso(
      'Rua Geraldo Rebelo, 1450',
      'É o mesmo endereço da sede. Confirmar o número oficial do prédio',
    ),
    situacao: confirmado('em-obra', post('Dfp9oJaz2gG')),
    unidades: confirmado(26, INVESTIGACAO),
    areaMin: confirmado(31, INVESTIGACAO),
    areaMax: confirmado(38, INVESTIGACAO),
    registroIncorporacao: bloqueante(null, `${FALTA_N3}. Exigido pela Lei 4.591/64, art. 32, § 3º`),
    cartorio: bloqueante(null, `${FALTA_N3}. Exigido pela Lei 4.591/64, art. 32, § 3º`),
    previsaoEntrega: confirmado('2027-09', post('Dfp9oJaz2gG')),
    marcos: [
      confirmado(
        { data: '2025-04-28', titulo: 'Sapatas', texto: 'Concretagem da fundação.' },
        post('DJnCySFSIUd'),
      ),
      confirmado(
        {
          data: '2025-06',
          titulo: 'Primeira laje',
          texto: 'Mais de 58\u00a0m³ de concreto.',
          imagem: 'src/assets/obra/laje1.webp',
          video: 'public/video/obra-laje-1.mp4',
        },
        post('DLSmmjuMNgC'),
      ),
      confirmado(
        {
          data: '2025-07-23',
          titulo: 'Segunda laje',
          texto: 'Mais de 60\u00a0m³ de concreto.',
          imagem: 'src/assets/obra/laje2.webp',
          video: 'public/video/obra-laje-2.mp4',
        },
        post('DMtDmAuSGio'),
      ),
      confirmado(
        {
          data: '2025-08',
          titulo: 'Terceira laje',
          texto: 'Estrutura em 80%, segundo a N3.',
          imagem: 'src/assets/obra/laje3.webp',
          video: 'public/video/obra-laje-3.mp4',
        },
        post('DOCK9QZDizv'),
      ),
      confirmado(
        {
          data: '2025-10',
          titulo: 'Última laje',
          texto: 'O prédio chega à altura final.',
          imagem: 'src/assets/obra/laje4.webp',
          video: 'public/video/obra-laje-4.mp4',
        },
        post('DQUtq2ajqQe'),
      ),
      confirmado(
        {
          data: '2026-11',
          titulo: 'Por dentro',
          texto: 'Porcelanato e gesso colocados. Janelas a instalar.',
          imagem: 'src/assets/obra/porcelanato.webp',
        },
        post('Dfp9oJaz2gG'),
      ),
      confirmado(
        { data: '2027-09', titulo: 'Chaves', texto: 'Previsão de entrega.', previsto: true },
        post('Dfp9oJaz2gG'),
      ),
    ],
    galeria: [
      'src/assets/casablanca/fachada-dia.webp',
      'src/assets/casablanca/fachada-noite.webp',
      'src/assets/casablanca/perspectiva.webp',
      'src/assets/casablanca/hall-elevador.webp',
      'src/assets/casablanca/living.webp',
      'src/assets/casablanca/dormitorio.webp',
      'src/assets/casablanca/salao-de-festas.webp',
      'src/assets/plantas/casablanca-areas.webp',
    ],
  },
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
    galeria: [
      'src/assets/cartier/fachada-frontal.webp',
      'src/assets/cartier/fachada-lateral.webp',
      'src/assets/cartier/aerea.webp',
    ],
  },
];
