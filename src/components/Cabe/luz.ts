import {
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  PointLight,
  SphereGeometry,
} from 'three';
import { mistura, trecho } from './horas.ts';
import type { Materiais } from './materiais.ts';
import { type Montagem, tinta, X, Z } from './montagem.ts';

// hora, cor do céu na luz, força, cor do sol, força, azimute, elevação, lâmpadas acesas
type Chave = readonly [number, Color, number, Color, number, number, number, number];
const c = (hex: string) => new Color(hex);
const DIA: readonly Chave[] = [
  [6.6, c('#E7EEF2'), 1.0, c('#FFD2A3'), 3.0, 52, 17, 0.1],
  [7.5, c('#F0F3EE'), 1.1, c('#FFE0B5'), 4.0, 44, 28, 0],
  [11, c('#F7F7F2'), 1.2, c('#FFF6E8'), 4.2, 8, 58, 0],
  [14.5, c('#F6F2E8'), 1.15, c('#FFECD0'), 4.2, -40, 46, 0],
  [17.2, c('#F0D9BE'), 0.95, c('#FFB872'), 4.2, -66, 24, 0.1],
  [18.3, c('#E6BF9E'), 0.8, c('#FF9450'), 3.8, -74, 16, 0.4],
  [19.2, c('#7F93A0'), 0.45, c('#FF8A5A'), 0.3, -84, 8, 0.9],
  [20.5, c('#6A8794'), 0.3, c('#8FB0D8'), 0.4, -40, 50, 1],
  [23.4, c('#587483'), 0.22, c('#9DBBE6'), 0.5, 24, 50, 0.42],
];

// x, z em px da planta; altura; força; alcance; se é a do quarto
const LAMPADAS: readonly (readonly [number, number, number, number, number, boolean])[] = [
  [560, 750, 1.95, 6, 4.8, false],
  [625, 750, 1.95, 7, 4.8, false],
  [640, 866, 1.35, 3.4, 3.8, false],
  [360, 690, 2, 4.4, 3.6, false],
  [262, 800, 1.9, 1.6, 2.6, false],
  [454, 484, 1.4, 2.6, 4.8, true],
];

/** Pendentes e luminária de chão: entram na malha do prédio. */
export function pendurarLampadas(o: Montagem): void {
  const bola = () => new SphereGeometry(0.075, 24, 18);
  for (const x of [560, 625]) {
    o.forma(['luzSala'], bola(), X(x), 1.95, Z(750));
    o.forma(tinta.preto, new CylinderGeometry(0.004, 0.004, 0.62, 6), X(x), 2.33, Z(750));
  }
  o.forma(['luzSala'], bola(), X(640), 1.35, Z(866));
  o.forma(tinta.ouro, new CylinderGeometry(0.012, 0.012, 1.3, 10), X(640), 0.65, Z(866));
  o.forma(tinta.ouro, new CylinderGeometry(0.12, 0.12, 0.02, 24), X(640), 0.01, Z(866));
  // Pendente ao lado da cama, como no render da suíte.
  o.forma(['luzQuarto'], new SphereGeometry(0.06, 24, 18), X(454), 1.4, Z(484));
  o.forma(tinta.ouro, new CylinderGeometry(0.004, 0.004, 1.1, 6), X(454), 2, Z(484));
}

export function criarLuz(m: Materiais, estreita: boolean) {
  const grupo = new Group();
  const ceu = new HemisphereLight('#FFFFFF', '#BDB4A2', 1);
  const sol = new DirectionalLight('#FFFFFF', 3);
  const mapa = estreita ? 1024 : 2048;
  sol.castShadow = true;
  sol.shadow.mapSize.set(mapa, mapa);
  Object.assign(sol.shadow.camera, { left: -5.2, right: 5.2, top: 5.6, bottom: -5.6, near: 4, far: 26 });
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.025;
  sol.shadow.radius = 3.5;
  sol.target.position.set(0.2, 0, 0);
  grupo.add(ceu, sol, sol.target);

  const lampadas = LAMPADAS.map(([x, z, y, forca, alcance, quarto]) => {
    const luz = new PointLight('#FFC47D', 0, alcance, 1.8);
    luz.position.set(X(x), y - 0.02, Z(z) + 0.05);
    grupo.add(luz);
    return { luz, forca, quarto };
  });

  /** Põe a luz na hora. Devolve quanto as lâmpadas estão acesas. */
  function acertar(hora: number): number {
    let i = 1;
    while (i < DIA.length - 1 && hora > DIA[i]![0]) i++;
    const a = DIA[i - 1]!;
    const b = DIA[i]!;
    const t = trecho(hora, a[0], b[0]);
    ceu.color.copy(a[1]).lerp(b[1], t);
    ceu.intensity = mistura(a[2], b[2], t);
    sol.color.copy(a[3]).lerp(b[3], t);
    sol.intensity = mistura(a[4], b[4], t);
    const az = mistura(a[5], b[5], t) * (Math.PI / 180);
    const el = mistura(a[6], b[6], t) * (Math.PI / 180);
    sol.position.set(Math.sin(az) * Math.cos(el) * 14 + 0.2, Math.sin(el) * 14, -Math.cos(az) * Math.cos(el) * 14);

    const acesas = mistura(a[7], b[7], t);
    // Na hora de dormir a sala apaga e a do quarto fica.
    const sono = trecho(hora, 21.5, 23);
    const sala = acesas * (1 - sono * 0.9);
    const quarto = acesas * (1 + sono * 1.9);
    for (const l of lampadas) l.luz.intensity = l.forca * (l.quarto ? quarto : sala);
    m.luzSala.emissiveIntensity = sala * 2.6;
    m.luzQuarto.emissiveIntensity = quarto * 2.2;
    return acesas;
  }

  return { grupo, sol, acertar };
}
