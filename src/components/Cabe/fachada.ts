import { mistura, SAIDA, suave, trecho } from './horas.ts';

/** Medidas da fachada numa base de 1440 × 900. A janela de onde a câmera sai é a terceira do último andar. */
export const BASE = { w: 1440, h: 900 } as const;
export const JANELA = { x: 616, y: 270, w: 67, h: 46 } as const;

export const ehEstreita = (largura: number): boolean => largura <= 820;

/** Altura da janela em relação à tela quando a fachada começa a entrar: cobre tudo, até em tela larga. */
const inicial = (w: number, h: number): number => Math.max(1.9, (w / h) * 1.12);

function quadroFinal(w: number, h: number) {
  const estreita = ehEstreita(w);
  const escala = Math.max(w / BASE.w, (h * (estreita ? 0.7 : 1)) / BASE.h);
  const cx = (JANELA.x + JANELA.w / 2) * escala;
  const cy = (JANELA.y + JANELA.h / 2) * escala;
  const x = estreita ? w / 2 - cx * 1.05 : (w - BASE.w * escala) / 2;
  const y = estreita ? h * 0.36 : Math.max(h - BASE.h * escala, 62 * escala);
  return { escala, cx, cy, x, y };
}

/**
 * Altura da janela na tela, como fração da altura da tela.
 * O 3D e a fachada usam esta mesma conta: por isso a troca não tem corte.
 */
export function fracaoDaJanela(p: number, w: number, h: number): number {
  const fim = (JANELA.h * quadroFinal(w, h).escala) / h;
  const t = suave(trecho(p, SAIDA.troca, SAIDA.fim));
  return Math.exp(mistura(Math.log(inicial(w, h)), Math.log(fim), t));
}

/** Posição e escala da fachada inteira, em px, com origem no canto da tela. */
export function quadroEm(p: number, w: number, h: number) {
  const f = quadroFinal(w, h);
  const zoom = (fracaoDaJanela(p, w, h) * h) / (JANELA.h * f.escala);
  const t = suave(trecho(p, SAIDA.troca + 0.02, SAIDA.fim));
  return {
    largura: BASE.w * f.escala,
    altura: BASE.h * f.escala,
    zoom,
    x: mistura(w / 2, f.x + f.cx, t) - f.cx * zoom,
    y: mistura(h / 2, f.y + f.cy, t) - f.cy * zoom,
  };
}

export function pintarFachada(raiz: HTMLElement, p: number, w: number, h: number): void {
  const quadro = raiz.querySelector<HTMLElement>('.quadro');
  const lume = raiz.querySelector<HTMLElement>('.lume');
  if (!quadro || !lume) return;
  const q = quadroEm(p, w, h);
  raiz.style.opacity = String(trecho(p, SAIDA.troca, SAIDA.coberto - 0.004));
  quadro.style.width = `${q.largura}px`;
  quadro.style.height = `${q.altura}px`;
  quadro.style.transform = `translate(${q.x}px,${q.y}px) scale(${q.zoom})`;
  lume.style.opacity = String(1 - trecho(p, SAIDA.coberto, SAIDA.coberto + 0.032));
}
