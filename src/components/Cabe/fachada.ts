import { mistura, SAIDA, suave, trecho } from './horas.ts';

/** Medidas da fachada numa base de 1440 × 900. A janela em que o quarto se dissolve é a terceira do último andar. */
export const BASE = { w: 1440, h: 900 } as const;
export const JANELA = { x: 616, y: 270, w: 67, h: 46 } as const;

export const ehEstreita = (largura: number): boolean => largura <= 820;

/** Quanto a fachada começa ampliada. Mais que isso, a imagem borra e ninguém entende que é um prédio. */
const AMPLIADA = 3.4;

function quadroFinal(w: number, h: number) {
  const estreita = ehEstreita(w);
  const escala = Math.max(w / BASE.w, (h * (estreita ? 0.7 : 1)) / BASE.h);
  const cx = (JANELA.x + JANELA.w / 2) * escala;
  const cy = (JANELA.y + JANELA.h / 2) * escala;
  const x = estreita ? w / 2 - cx * 1.05 : (w - BASE.w * escala) / 2;
  const y = estreita ? h * 0.36 : Math.max(h - BASE.h * escala, 62 * escala);
  return { escala, cx, cy, x, y };
}

/** Posição e escala da fachada inteira, em px, com origem no canto da tela. */
export function quadroEm(p: number, w: number, h: number) {
  const f = quadroFinal(w, h);
  const t = suave(trecho(p, SAIDA.troca, SAIDA.fim));
  const zoom = AMPLIADA ** (1 - t);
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
  if (!quadro) return;
  const q = quadroEm(p, w, h);
  raiz.style.opacity = String(trecho(p, SAIDA.troca, SAIDA.coberto));
  quadro.style.width = `${q.largura}px`;
  quadro.style.height = `${q.altura}px`;
  quadro.style.transform = `translate(${q.x}px,${q.y}px) scale(${q.zoom})`;
}
