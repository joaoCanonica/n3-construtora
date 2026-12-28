import { confirmado, type Campo } from './campo.ts';

const PLANTA = 'Planta publicada pela N3 no Instagram (I53 do mapa de mídia)';
const TOUR = 'Tour do Casablanca, Instagram da N3, publicação DgirIVhzdRZ, 04/12/2026';

export type Passo = {
  id: string;
  relogio: string;
  nome: string;
  ambiente: string;
  titulo: string;
  texto: Campo<string>;
};

/** Um dia dentro do loft. A ordem e as horas casam com PASSOS em components/Cabe/horas.ts. */
export const passos: Passo[] = [
  {
    id: 'acordar',
    relogio: '06:40',
    nome: 'Acordar',
    ambiente: 'Planta completa: 32,79 m²',
    titulo: 'Cabe uma vida inteira.',
    texto: confirmado(
      'Este é o loft do Residencial Casablanca, em Tijucas, medido na planta. Role a página e passe um dia dentro dele.',
      PLANTA,
    ),
  },
  {
    id: 'cafe',
    relogio: '07:25',
    nome: 'Café',
    ambiente: 'Living com cozinha: 17,90 m²',
    titulo: 'Cabe café sem pressa.',
    texto: confirmado(
      'Bancada em L, com cuba, cooktop, tanque e lugar para a máquina. A janela fica em cima da pia.',
      PLANTA,
    ),
  },
  {
    id: 'trabalho',
    relogio: '14:30',
    nome: 'Trabalho',
    ambiente: 'Living com cozinha: 17,90 m²',
    titulo: 'Cabe o trabalho.',
    // O protótipo dizia "a poucas quadras". A N3 só diz "perto": sem distância até alguém medir.
    texto: confirmado(
      'A bancada entre a cozinha e a sala vira escritório até o fim da tarde. Para quem estuda, a Univali fica perto.',
      'Planta (I53) e reel da N3 sobre o primeiro apê (V5 do mapa de mídia)',
    ),
  },
  {
    id: 'chegada',
    relogio: '18:10',
    nome: 'Chegada',
    ambiente: 'Entrada',
    titulo: 'Cabe chegar em casa.',
    texto: confirmado('Vaga coberta, elevador, porta. As compras sobem sem escada.', TOUR),
  },
  {
    id: 'amigos',
    relogio: '20:30',
    nome: 'Amigos',
    ambiente: 'Living com cozinha: 17,90 m²',
    titulo: 'Cabem os amigos.',
    texto: confirmado(
      'Sala integrada para quem vem sempre. Quando vier todo mundo, o salão de festas fica no térreo, mobiliado.',
      TOUR,
    ),
  },
  {
    id: 'silencio',
    relogio: '23:10',
    nome: 'Silêncio',
    ambiente: 'Dormitório: 11,25 m²',
    titulo: 'Cabe silêncio.',
    texto: confirmado(
      'O dormitório tem 11,25 m² e porta. Armário em L, cama de casal, infraestrutura para ar-condicionado.',
      `${PLANTA}. ${TOUR}`,
    ),
  },
];
