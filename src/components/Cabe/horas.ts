import type { Hora } from '../../lib/formato.ts';

export const limitar = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const trecho = (x: number, a: number, b: number): number => limitar((x - a) / (b - a));
export const suave = (x: number): number => x * x * (3 - 2 * x);
export const mistura = (a: number, b: number, t: number): number => a + (b - a) * t;

/** p: ponto da rolagem (0 a 1) em que a hora está no lugar. de/ate: onde o texto aparece. */
export type Parada = { p: number; hora: number; de: number; ate: number };

export const PARADAS: readonly Parada[] = [
  { p: 0, hora: 6 + 40 / 60, de: 0, ate: 0.085 },
  { p: 0.165, hora: 7 + 25 / 60, de: 0.105, ate: 0.225 },
  { p: 0.305, hora: 14.5, de: 0.245, ate: 0.365 },
  { p: 0.445, hora: 18 + 10 / 60, de: 0.385, ate: 0.505 },
  { p: 0.585, hora: 20.5, de: 0.525, ate: 0.645 },
  { p: 0.72, hora: 23 + 10 / 60, de: 0.665, ate: 0.765 },
];

/** A saída: a câmera atravessa a janela, a fachada entra e se afasta. */
export const SAIDA = {
  inicio: 0.77,
  /** Já de frente para a sala, com a janela maior que a tela. A fachada começa a entrar aqui. */
  troca: 0.83,
  /** O 3D já está coberto e para de desenhar. */
  coberto: 0.852,
  fim: 0.93,
} as const;

/** A hora anda entre uma parada e outra e descansa enquanto o texto está na tela. */
export function horaEm(p: number): number {
  for (let i = 1; i < PARADAS.length; i++) {
    const a = PARADAS[i - 1]!;
    const b = PARADAS[i]!;
    if (p <= b.p) return mistura(a.hora, b.hora, suave(trecho(p, a.p + 0.045, b.p - 0.03)));
  }
  return PARADAS.at(-1)!.hora;
}

export function paradaEm(p: number): number {
  let atual = 0;
  PARADAS.forEach((x, i) => {
    if (p >= x.p - 0.055) atual = i;
  });
  return atual;
}

/** Quanto da parada i já passou, para a linha das horas. */
export function andamento(p: number, i: number): number {
  const inicio = i ? PARADAS[i]!.p - 0.055 : 0;
  const fim = PARADAS[i + 1] ? PARADAS[i + 1]!.p - 0.055 : SAIDA.inicio;
  return trecho(p, inicio, fim);
}

/** 7,4166 vira "07:25". Anda de 5 em 5 minutos. */
export function relogio(hora: number): string {
  const minutos = Math.round(hora * 12) * 5;
  return `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;
}

/** Qual conjunto de cores vale nesta hora. */
export function periodo(hora: number): Hora {
  if (hora < 10) return 'manha';
  if (hora < 16.8) return 'dia';
  return hora < 18.75 ? 'tarde' : 'noite';
}

export type Rgb = readonly [number, number, number];
type Ceu = Record<'manha' | 'dia' | 'tarde' | 'noite', Rgb>;

export function lerHex(hex: string): Rgb {
  const n = parseInt(hex.trim().slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const CEU: readonly [number, keyof Ceu][] = [
  [7.4, 'manha'],
  [12, 'dia'],
  [15.5, 'dia'],
  [18.1, 'tarde'],
  [18.4, 'tarde'],
  [19.6, 'noite'],
];

/** O céu é sempre mistura das cores dos tokens. */
export function ceuEm(hora: number, cores: Ceu): Rgb {
  let i = 1;
  while (i < CEU.length - 1 && hora > CEU[i]![0]) i++;
  const [h0, c0] = CEU[i - 1]!;
  const [h1, c1] = CEU[i]!;
  const t = trecho(hora, h0, h1);
  const [a, b] = [cores[c0], cores[c1]];
  return [0, 1, 2].map((k) => Math.round(mistura(a[k]!, b[k]!, t))) as unknown as Rgb;
}
