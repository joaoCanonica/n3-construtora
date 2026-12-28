/** Janelas da frente, em px de uma base de 1440 × 900 sobre fachada-noite.webp. */
export type Janela = { id: string; nome: string; x: number; y: number; w: number; h: number };
export type Fachada = { arquivo: string; base: { w: number; h: number }; janelas: Janela[] };

const X = [382, 499, 616, 753, 877, 996];
const W = [62, 64, 67, 66, 64, 65];
const Y = [
  [284, 284, 270, 271, 284, 284],
  [406, 406, 397, 397, 406, 406],
  [529, 529, 523, 524, 529, 529],
];
/** Até onde a luz aparece: a floreira cobre o pé de algumas. Medido na imagem. */
const H = [
  [46, 37, 46, 44, 37, 46],
  [46, 38, 46, 46, 38, 46],
  [46, 43, 46, 46, 43, 46],
];
const FILEIRAS = ['cima', 'meio', 'baixo'];

/** As ids não falam em número de andar: quem diz o andar da unidade é a tabela da N3. */
export const fachadas: Record<string, Fachada> = {
  casablanca: {
    arquivo: 'src/assets/casablanca/fachada-noite.webp',
    base: { w: 1440, h: 900 },
    janelas: Y.flatMap((linha, l) =>
      linha.map((y, c) => ({
        id: `${FILEIRAS[l]}-${c + 1}`,
        nome: `fileira de ${FILEIRAS[l]}, ${c + 1}ª janela da esquerda para a direita`,
        x: X[c]!,
        y,
        w: W[c]!,
        h: H[l]![c]!,
      })),
    ),
  },
};
