import { aviso, bloqueante, confirmado } from './campo.ts';
import type { EntradaEmpreendimento } from './esquema.ts';

const INVESTIGACAO = 'Publicações da N3 no Instagram, reunidas em docs/N3_INVESTIGACAO_CLIENTE.md';
const FALTA_N3 = 'A N3 precisa informar';
const PEDIDO = 'Veio no pedido, sem fonte aberta. Confirmar com a N3';
const TOUR = 'Tour do Casablanca, Instagram da N3, publicação DgirIVhzdRZ, 04/12/2026';
const post = (codigo: string) => `Instagram da N3, publicação ${codigo}`;

export const empreendimentos: EntradaEmpreendimento[] = [
  {
    id: 'bella-cassia',
    nome: 'Bella Cassia',
    cidade: confirmado('Blumenau', INVESTIGACAO),
    situacao: confirmado('entregue', INVESTIGACAO),
    ano: aviso(null, 'O story da N3 dá o ano do início, não o da entrega. Confirmar'),
    unidades: confirmado(3, INVESTIGACAO),
  },
  {
    id: 'amanda-luiza',
    nome: 'Amanda Luiza',
    cidade: confirmado('Blumenau', INVESTIGACAO),
    situacao: confirmado('entregue', INVESTIGACAO),
    inicio: confirmado(2014, 'Story "Sobre nós" da N3 (I4 do mapa de mídia)'),
    ano: aviso(null, 'O story da N3 dá o ano do início, não o da entrega. Confirmar'),
    unidades: confirmado(5, INVESTIGACAO),
  },
  {
    id: 'tannat',
    nome: 'Tannat',
    cidade: confirmado('Tijucas', INVESTIGACAO),
    situacao: confirmado('entregue', INVESTIGACAO),
    inicio: confirmado(2020, 'Story "Sobre nós" da N3 (I5 do mapa de mídia)'),
    ano: aviso(null, 'O story da N3 dá o ano do início, não o da entrega. Confirmar'),
    unidades: aviso(null, FALTA_N3),
  },
  {
    id: 'carmenere',
    nome: 'Carménère',
    cidade: confirmado('Tijucas', INVESTIGACAO),
    bairro: confirmado('Areias', INVESTIGACAO),
    situacao: confirmado('entregue', INVESTIGACAO),
    inicio: confirmado(2021, 'Story "Sobre nós" da N3 (I6 do mapa de mídia)'),
    ano: aviso(null, 'O story da N3 dá o ano do início, não o da entrega. Confirmar'),
    unidades: aviso(null, FALTA_N3),
  },
  {
    id: 'merlot',
    nome: 'Merlot',
    cidade: confirmado('Tijucas', INVESTIGACAO),
    situacao: confirmado('entregue', post('DAbfUJ4P-YS')),
    ano: confirmado(2024, post('DAbfUJ4P-YS')),
    entregueEm: confirmado('2024-09', post('DAbfUJ4P-YS')),
    unidades: aviso(18, PEDIDO),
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
    capa: 'src/assets/casablanca/perspectiva.webp',
    galeria: [
      { arquivo: 'src/assets/casablanca/fachada-dia.webp', legenda: 'Fachada' },
      { arquivo: 'src/assets/casablanca/hall-elevador.webp', legenda: 'Hall do elevador' },
      { arquivo: 'src/assets/casablanca/living.webp', legenda: 'Living com cozinha' },
      { arquivo: 'src/assets/casablanca/dormitorio.webp', legenda: 'Dormitório' },
      { arquivo: 'src/assets/casablanca/salao-de-festas.webp', legenda: 'Salão de festas' },
    ],
    plantas: [
      confirmado(
        {
          id: 'loft',
          arquivo: 'src/assets/plantas/casablanca-areas.webp',
          ambientes: [
            { nome: 'Living com cozinha', area: 17.9 },
            { nome: 'Dormitório', area: 11.25 },
            { nome: 'Banheiro', area: 3.64 },
          ],
        },
        'Planta publicada pela N3 no Instagram (I53 do mapa de mídia)',
      ),
    ],
    detalhes: [
      { rotulo: 'Vagas', valor: confirmado('Todas cobertas', TOUR) },
      { rotulo: 'Matrícula da vaga', valor: aviso<string>(null, 'Só publicar "vaga com matrícula" com o memorial na mão') },
      { rotulo: 'Elevador', valor: confirmado('Sim', TOUR) },
      {
        rotulo: 'Salão de festas',
        valor: confirmado('Ao lado do elevador, com churrasqueira a carvão e banheiro acessível', TOUR),
      },
      { rotulo: 'Água, gás e energia', valor: confirmado('Individuais', TOUR) },
      { rotulo: 'Ar-condicionado', valor: confirmado('Infraestrutura pronta', TOUR) },
      { rotulo: 'Janela e box', valor: confirmado('Acabamento em pedra', TOUR) },
      { rotulo: 'Piso', valor: confirmado('Porcelanato', post('Dfp9oJaz2gG')) },
    ],
    localizacao: confirmado(
      'Bairro Universitário, em Tijucas. A Univali fica perto.',
      'Reel da N3 sobre o primeiro apê (V5 do mapa de mídia)',
    ),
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
    capa: 'src/assets/cartier/fachada-lateral.webp',
    galeria: [
      { arquivo: 'src/assets/cartier/fachada-frontal.webp', legenda: 'Fachada' },
      { arquivo: 'src/assets/cartier/aerea.webp', legenda: 'Vista de cima' },
    ],
    localizacao: confirmado('Bairro Areias, em Tijucas.', INVESTIGACAO),
  },
];
