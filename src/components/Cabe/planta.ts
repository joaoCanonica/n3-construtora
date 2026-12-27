import {
  BoxGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
} from 'three';
import { type Materiais, type Rect, texturaDoPiso } from './materiais.ts';
import { ESCALA, Montagem, tinta, X, Z } from './montagem.ts';

const ALTA = 2.55;
/** Paredes do lado da câmera são cortadas a 1,02 m para dar para ver dentro. */
const MEIA = 1.02;

// x0, z0, x1, z1 em px da planta; base e altura em metros. Medidas da planta publicada: não mexer.
const PAREDES: readonly (readonly [number, number, number, number, number, number])[] = [
  // norte, com a janela do quarto entre 390 e 525
  [322, 281, 390, 290, 0, ALTA],
  [525, 281, 675, 290, 0, ALTA],
  [390, 281, 525, 290, 0, 0.95],
  [390, 281, 525, 290, 2.2, 0.35],
  // oeste, com a janela da cozinha entre 545 e 655
  [322, 290, 330, 545, 0, ALTA],
  [322, 655, 330, 678, 0, ALTA],
  [322, 545, 330, 655, 0, 1.12],
  [322, 545, 330, 655, 2.1, 0.45],
  // leste, sul e divisória
  [660, 290, 675, 919, 0, MEIA],
  [322, 912, 415, 919, 0, MEIA],
  [484, 912, 660, 919, 0, MEIA],
  [330, 525, 574, 535, 0, MEIA],
  [644, 525, 660, 535, 0, MEIA],
  // banheiro
  [205, 669, 240, 678, 0, ALTA],
  [296, 669, 322, 678, 0, ALTA],
  [240, 669, 296, 678, 0, 1.5],
  [240, 669, 296, 678, 2.1, 0.45],
  [205, 678, 213, 919, 0, MEIA],
  [213, 911, 322, 919, 0, MEIA],
  [320, 678, 330, 838, 0, MEIA],
  [320, 903, 330, 912, 0, MEIA],
];

const JANELAS: readonly (readonly [number, number, number, number, number, number])[] = [
  [390, 284, 525, 287, 0.95, 1.25],
  [324, 545, 327, 655, 1.12, 0.98],
  [240, 672, 296, 675, 1.5, 0.6],
];

const PISO: readonly Rect[] = [
  [322, 281, 675, 919],
  [205, 669, 322, 919],
];
const AREA: Rect = [205, 281, 675, 919];

/** Plano do piso com um UV só para a planta inteira. Serve ao porcelanato e ao reflexo. */
export function geometriaDoPiso(): BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const nor: number[] = [];
  const [ax, az, bx, bz] = AREA;
  for (const [x0, z0, x1, z1] of PISO) {
    for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]] as const) {
      // No plano XY, para o reflexo: quem usa deita a malha com rotation.x = -90°.
      pos.push(X(x), -Z(z), 0);
      nor.push(0, 0, 1);
      uv.push((x - ax) / (bx - ax), 1 - (z - az) / (bz - az));
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}

export function criarPiso(estreita: boolean): Mesh {
  const paredes = PAREDES.filter((p) => p[4] === 0).map(([a, b, c, d]) => [a, b, c, d] as const);
  const map = texturaDoPiso(AREA, ESCALA, paredes, estreita ? 1024 : 1536);
  const piso = new Mesh(geometriaDoPiso(), new MeshStandardMaterial({ map, roughness: 0.3 }));
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  return piso;
}

export function erguerParedes(o: Montagem): void {
  for (const [x0, z0, x1, z1] of PISO) o.caixa(tinta.corte, x0, z0, x1, z1, -0.17, 0.165);
  for (const [a, b, c, d, base, altura] of PAREDES) {
    o.caixa(tinta.parede, a, b, c, d, base, altura);
    if (base + altura >= MEIA) o.caixa(tinta.corte, a - 0.4, b - 0.4, c + 0.4, d + 0.4, base + altura, 0.022);
  }
  for (const [a, b, c, d, y, h] of JANELAS) {
    o.caixa(tinta.vidro, a, b, c, d, y, h);
    const [mx, mz] = [(a + c) / 2, (b + d) / 2];
    if (c - a > d - b) {
      o.caixa(tinta.laca, mx - 1.6, b - 1, mx + 1.6, d + 1, y, h);
      for (const v of [y, y + h - 0.05]) o.caixa(tinta.laca, a, b - 1, c, d + 1, v, 0.05);
      for (const v of [a, c - 3]) o.caixa(tinta.laca, v, b - 1, v + 3, d + 1, y, h);
    } else {
      o.caixa(tinta.laca, a - 1, mz - 1.6, c + 1, mz + 1.6, y, h);
      for (const v of [y, y + h - 0.05]) o.caixa(tinta.laca, a - 1, b, c + 1, d, v, 0.05);
      for (const v of [b, d - 3]) o.caixa(tinta.laca, a - 1, v, c + 1, v + 3, y, h);
    }
  }
  // Peitoril de pedra nas duas janelas maiores.
  o.caixa(tinta.marmore, 388, 280, 527, 293, 0.93, 0.025, { r: 0.008 });
  o.caixa(tinta.marmore, 320, 543, 333, 657, 1.1, 0.025, { r: 0.008 });
}

/** Antes de a câmera sair pela janela, as paredes cortadas sobem e o teto fecha: de fora, é um quarto de verdade. */
export function fecharQuarto(o: Montagem): void {
  o.entrar(0.783, 0.018);
  o.caixa(tinta.parede, 330, 524.5, 660, 535.5, MEIA, ALTA - MEIA);
  o.caixa(tinta.parede, 659.5, 290, 675, 535.5, MEIA, ALTA - MEIA);
  o.caixa(tinta.branco, 322, 281, 675, 536, ALTA, 0.08);
}

export type Portas = { entrada: Mesh; quarto: Mesh; banheiro: Mesh };

/** As portas giram, então ficam fora da malha única. px e pz são a dobradiça. */
export function criarPortas(m: Materiais): Portas {
  const porta = (px: number, pz: number, comprimento: number, lado: 1 | -1, angulo: number): Mesh => {
    const o = new Montagem();
    const meio = (comprimento / 2) * lado;
    o.forma(tinta.branco, new BoxGeometry(comprimento, MEIA, 0.04), meio, MEIA / 2, 0);
    o.forma(tinta.corte, new BoxGeometry(comprimento, 0.022, 0.045), meio, 1.03, 0);
    for (const z of [0.045, -0.045]) {
      o.forma(tinta.corte, new SphereGeometry(0.028, 12, 8), (comprimento - 0.08) * lado, 0.92, z);
    }
    const malha = o.fechar(m).children[0] as Mesh;
    malha.position.set(X(px), 0, Z(pz));
    malha.rotation.y = angulo;
    return malha;
  };
  return {
    entrada: porta(484, 915, 0.83, -1, 0),
    quarto: porta(644, 530, 0.83, -1, -1.35),
    banheiro: porta(325, 903, 0.76, -1, 1.25),
  };
}

/** Chão em volta do prédio: só recebe a sombra. */
export const geometriaDoChao = () => new PlaneGeometry(60, 60).rotateX(-Math.PI / 2);
