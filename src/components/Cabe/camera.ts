import { ehEstreita } from './fachada.ts';
import { mistura, suave, trecho } from './horas.ts';

export const CAMPO = 26;
const TAN = Math.tan((CAMPO / 2) * (Math.PI / 180));
const RAD = Math.PI / 180;

export type Vista = {
  posicao: [number, number, number];
  alvo: [number, number, number];
  /** Deslocamento do quadro, em fração da tela: abre espaço para o texto. */
  desvio: [number, number];
};

// p, alvo x y z, distância, azimute, elevação, lateral (1 = loft à direita do texto)
const CHAVES: readonly (readonly number[])[] = [
  [0, 0, 0.2, 0.1, 20.5, 20, 56, 1],
  [0.085, 0, 0.2, 0.1, 19.4, 17, 54, 1],
  [0.165, -0.35, 0.6, 0.15, 11.6, 34, 41, 1],
  [0.225, -0.35, 0.6, 0.2, 11.0, 29, 39, 1],
  [0.305, 0.9, 0.7, 1.2, 10.8, -24, 38, 1],
  [0.365, 0.9, 0.7, 1.3, 10.2, -17, 37, 1],
  [0.445, 0.75, 0.5, 1.9, 12.0, 24, 44, 1],
  [0.505, 0.75, 0.5, 1.8, 11.4, 27, 43, 1],
  [0.585, 1.1, 0.6, 1.8, 10.6, -26, 40, 1],
  [0.645, 1.1, 0.6, 1.8, 10.0, -19, 39, 1],
  [0.72, 0.75, 0.4, -2.2, 10.4, 34, 46, 1],
  [0.815, 0.75, 0.4, -2.3, 9.0, 40, 42, 1],
];

/** Interpolação cúbica monotônica: passa pelas chaves sem parar nem passar do ponto. */
function curva(p: number, coluna: number): number {
  const n = CHAVES.length;
  const x = (i: number) => CHAVES[i]![0]!;
  const y = (i: number) => CHAVES[i]![coluna]!;
  if (p <= x(0)) return y(0);
  if (p >= x(n - 1)) return y(n - 1);
  let i = 0;
  while (p > x(i + 1)) i++;
  const inclinacao = (k: number) => (y(k + 1) - y(k)) / (x(k + 1) - x(k));
  const tangente = (k: number) => {
    if (k === 0) return inclinacao(0);
    if (k === n - 1) return inclinacao(n - 2);
    const [a, b] = [inclinacao(k - 1), inclinacao(k)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = x(i + 1) - x(i);
  const t = (p - x(i)) / h;
  const [t2, t3] = [t * t, t * t * t];
  return (
    (2 * t3 - 3 * t2 + 1) * y(i) +
    (t3 - 2 * t2 + t) * h * tangente(i) +
    (-2 * t3 + 3 * t2) * y(i + 1) +
    (t3 - t2) * h * tangente(i + 1)
  );
}

export const desvioPadrao = (w: number): [number, number] => (ehEstreita(w) ? [0, 0.19] : [-0.21, -0.015]);

/**
 * Onde a câmera está em cada ponto da rolagem.
 * entrada: 0 = vista de cima, em cima da planta publicada; 1 = posição normal.
 */
export function vistaEm(p: number, w: number, h: number, entrada = 1, distPlanta = 20): Vista {
  const formato = w / h;
  const longe = ehEstreita(w)
    ? mistura(1.62, 1.3, trecho(formato, 0.45, 0.75)) * mistura(1.26, 0.92, trecho(p, 0.07, 0.14))
    : Math.max(1, 1.78 / formato);
  const lateral = curva(p, 7);
  const e = suave(entrada);

  const alvo: [number, number, number] = [curva(p, 1) * e, curva(p, 2) * e, curva(p, 3) * e];
  const dist = mistura(distPlanta, curva(p, 4) * mistura(1, longe, lateral), e);
  const az = curva(p, 5) * e * RAD;
  const el = mistura(89.9, curva(p, 6), e) * RAD;
  const [dx, dy] = desvioPadrao(w);
  return {
    posicao: [
      alvo[0] + Math.sin(az) * Math.cos(el) * dist,
      alvo[1] + Math.sin(el) * dist,
      alvo[2] + Math.cos(az) * Math.cos(el) * dist,
    ],
    alvo,
    desvio: [dx * lateral, dy * lateral],
  };
}

/** Distância em que o piso do 3D fica do tamanho da imagem da planta (652 px a 83,03 px por metro). */
export const distanciaDaPlanta = (alturaImagem: number, alturaTela: number): number =>
  ((652 / 83.03) * alturaTela) / (alturaImagem * 2 * TAN);
