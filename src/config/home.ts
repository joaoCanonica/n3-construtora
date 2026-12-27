import { type Campo, confirmado } from './campo.ts';

const TOUR = 'Tour do Casablanca, Instagram da N3, publicação DgirIVhzdRZ, 04/12/2026';
const HISTORIA = 'História contada pela N3 no Instagram, dezembro de 2026';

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

// O ano do Carménère e a origem do nome Amanda Luiza esperam a N3 (ver empreendimentos.ts e empresa.ts).
export const historia: { ano: number; texto: Campo<string> }[] = [
  {
    ano: 2010,
    texto: confirmado('Fabrício e Luciane constroem o Bella Cassia, em Blumenau. São três unidades.', HISTORIA),
  },
  { ano: 2014, texto: confirmado('Residencial Amanda Luiza, com cinco unidades.', HISTORIA) },
  { ano: 2020, texto: confirmado('Chegada a Tijucas, com o Tannat.', HISTORIA) },
  {
    ano: 2024,
    texto: confirmado(
      'Entrega do Merlot. A N3 chega a 37 unidades entregues.',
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
