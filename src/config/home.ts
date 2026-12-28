import { type Campo, confirmado } from './campo.ts';

const TOUR = 'Tour do Casablanca, Instagram da N3, publicação DgirIVhzdRZ, 04/12/2026';
const STORIES = 'Stories "Sobre nós" da N3 (I2 a I6 do mapa de mídia)';

export type Fato = { titulo: string; texto: Campo<string>; imagem: string; legenda: string };

export const porTrasDaParede: Fato[] = [
  {
    titulo: 'Tubos e conexões Tigre.',
    texto: confirmado(
      'É a parte que fica escondida. A N3 usa boa conexão para ninguém ter que quebrar a sua parede depois.',
      'Vídeo da N3 sobre as conexões (V1 do mapa de mídia)',
    ),
    imagem: 'src/assets/parede/tubos.webp',
    legenda: 'Tubulação antes do forro',
  },
  {
    titulo: 'Água, gás e energia individuais.',
    texto: confirmado('Cada loft com o seu. A N3 informa que tudo já foi testado.', TOUR),
    imagem: 'src/assets/parede/instalacoes.webp',
    legenda: 'Canos e conduítes antes do reboco',
  },
  {
    titulo: 'Massa acrílica no banheiro.',
    texto: confirmado('O inquilino furou a parede e foi embora. Com massa acrílica, o reparo é fácil.', TOUR),
    imagem: 'src/assets/parede/acabamento.webp',
    legenda: 'Parede revestida no Casablanca, novembro de 2026',
  },
];

/** Os stories dão o ano em que cada obra começou, não o da entrega. */
export const historia: { ano: number; texto: Campo<string> }[] = [
  {
    ano: 2010,
    texto: confirmado(
      'Fabrício e Luciane começam em Blumenau, com a reforma de uma casa. Depois vem o Bella Cassia, com três unidades.',
      STORIES,
    ),
  },
  { ano: 2014, texto: confirmado('Começa o Residencial Amanda Luiza, com cinco unidades.', STORIES) },
  { ano: 2020, texto: confirmado('Chegada a Tijucas, com os sobrados do Tannat.', STORIES) },
  { ano: 2021, texto: confirmado('Começa o Carménère, de 1 quarto, já em estilo loft.', STORIES) },
  {
    ano: 2024,
    texto: confirmado(
      'Entrega do Merlot, em setembro. No mesmo ano, a N3 publica a soma de 37 unidades entregues.',
      'Instagram da N3: publicação DAbfUJ4P-YS e story de 2024 (I7 do mapa de mídia)',
    ),
  },
  {
    ano: 2026,
    texto: confirmado(
      'Homenagem da ACIT/CDL Tijucas pelos 15 anos. Casablanca em acabamento.',
      'Jubileu Empresarial 2026 e publicação Dfp9oJaz2gG',
    ),
  },
];
