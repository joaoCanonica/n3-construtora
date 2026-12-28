import { describe, expect, it } from 'vitest';
import { JANELA_QUARTO, CAMPO, vistaEm } from '../src/components/Cabe/camera.ts';
import { fracaoDaJanela, JANELA, quadroEm } from '../src/components/Cabe/fachada.ts';
import { ceuEm, horaEm, PARADAS, paradaEm, periodo, relogio, SAIDA } from '../src/components/Cabe/horas.ts';
import { passos } from '../src/config/cabe.ts';

const TELAS = [[390, 844], [820, 1180], [1440, 900], [2560, 1080]] as const;

describe('abertura', () => {
  it('cada parada mostra a hora escrita no texto e acende o botão certo', () => {
    expect(PARADAS).toHaveLength(passos.length);
    PARADAS.forEach(({ p, de, ate }, i) => {
      expect(relogio(horaEm(p))).toBe(passos[i]!.relogio);
      expect(paradaEm(p)).toBe(i);
      expect(p >= de && p < ate).toBe(true);
    });
  });

  it('o relógio nunca anda para trás', () => {
    let antes = 0;
    for (let p = 0; p <= 1; p += 0.002) {
      expect(horaEm(p)).toBeGreaterThanOrEqual(antes);
      antes = horaEm(p);
    }
  });

  it('o céu para exatamente nas cores dos tokens', () => {
    const cores = { manha: [1, 1, 1], dia: [2, 2, 2], tarde: [3, 3, 3], noite: [4, 4, 4] } as const;
    for (const { hora } of PARADAS) expect(ceuEm(hora, cores)).toEqual(cores[periodo(hora) as keyof typeof cores]);
  });

  it('a câmera não dá salto em nenhuma tela', () => {
    for (const [w, h] of TELAS) {
      let antes = vistaEm(0, w, h).posicao;
      for (let p = 0.0005; p <= SAIDA.coberto; p += 0.0005) {
        const agora = vistaEm(p, w, h).posicao;
        expect(Math.hypot(...agora.map((x, i) => x - antes[i]!)), `${w}x${h} em ${p}`).toBeLessThan(0.45);
        antes = agora;
      }
    }
  });

  it('na troca, a janela do 3D e a da fachada têm o mesmo tamanho e lugar', () => {
    for (const [w, h] of TELAS) {
      const p = SAIDA.troca + 0.01;
      const { posicao } = vistaEm(p, w, h);
      const dist = JANELA_QUARTO.z - posicao[2];
      const no3d = JANELA_QUARTO.altura / (2 * dist * Math.tan((CAMPO / 2) * (Math.PI / 180)));
      expect(no3d).toBeCloseTo(fracaoDaJanela(p, w, h), 5);
      const q = quadroEm(p, w, h);
      const escala = (q.largura / 1440) * q.zoom;
      expect((JANELA.h * escala) / h).toBeCloseTo(no3d, 5);
      expect(q.x + (JANELA.x + JANELA.w / 2) * escala).toBeCloseTo(w / 2, 3);
    }
  });
});
