import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  Color,
  Euler,
  Group,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { COR, type Materiais, type Rect, type Tipo } from './materiais.ts';

/** Escala da planta publicada: 83,03 px por metro. Não mexer. */
export const ESCALA = 83.03;
export const X = (px: number): number => (px - 440) / ESCALA;
export const Z = (px: number): number => (px - 600) / ESCALA;

export type Tinta = readonly [Tipo, string?];
export const tinta = {
  parede: ['fosco', COR.parede],
  corte: ['fosco', COR.corte],
  branco: ['fosco', COR.branco],
  laca: ['liso', COR.branco],
  linho: ['tecido', COR.linho],
  lencol: ['tecido', COR.branco],
  manta: ['tecido', COR.manta],
  sofa: ['tecido', COR.sofa],
  verde: ['tecido', COR.verde],
  barro: ['fosco', COR.barro],
  folha: ['fosco', COR.folha],
  folhaClara: ['fosco', COR.folhaClara],
  preto: ['liso', COR.preto],
  inox: ['metal', COR.inox],
  ouro: ['metal', COR.ouro],
  madeira: ['madeira'],
  marmore: ['marmore'],
  tapete: ['tapete'],
  vidro: ['vidro', '#DCEBEE'],
  vinho: ['vidro', COR.vinho],
  tela: ['tela'],
} as const satisfies Record<string, Tinta>;

type Giro = { rx?: number; ry?: number; rz?: number; escala?: readonly [number, number, number] };
type Caixa = { r?: number; rx?: number; contato?: boolean };

const TEXTURA: Partial<Record<Tipo, number>> = { madeira: 0.9, marmore: 1.3, tapete: 0.7 };

/** Junta tudo que é do mesmo material em uma malha, para gastar poucas chamadas de desenho. */
export class Montagem {
  private pecas = new Map<Tipo, BufferGeometry[]>();
  private grupo = 0;
  /** Ponto da rolagem em que cada grupo chega. O grupo 0 é o prédio: já está lá. */
  readonly chegadas: { p: number; duracao: number }[] = [{ p: -1, duracao: 0.1 }];

  entrar(p: number, duracao = 0.035): number {
    this.chegadas.push({ p, duracao });
    return (this.grupo = this.chegadas.length - 1);
  }

  /** Caixa medida em px da planta: x0, z0, x1, z1, base e altura em metros. */
  caixa(t: Tinta, x0: number, z0: number, x1: number, z1: number, base: number, altura: number, o: Caixa = {}): void {
    const w = Math.abs(x1 - x0) / ESCALA;
    const d = Math.abs(z1 - z0) / ESCALA;
    const g = o.r
      ? new RoundedBoxGeometry(w, altura, d, 3, Math.min(o.r, altura / 2.05, w / 2.05, d / 2.05))
      : new BoxGeometry(w, altura, d);
    this.forma(t, g, X((x0 + x1) / 2), base + altura / 2, Z((z0 + z1) / 2), o.rx ? { rx: o.rx } : {});
    if (o.contato) this.contato([x0, z0, x1, z1]);
  }

  /** Qualquer geometria, na posição em metros. */
  forma([tipo, cor]: Tinta, geo: BufferGeometry, x: number, y: number, z: number, o: Giro = {}): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    const [sx, sy, sz] = o.escala ?? [1, 1, 1];
    g.applyMatrix4(
      new Matrix4().compose(
        new Vector3(x, y, z),
        new Quaternion().setFromEuler(new Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)),
        new Vector3(sx, sy, sz),
      ),
    );
    const passo = TEXTURA[tipo];
    if (passo) uvPeloMundo(g, passo, tipo === 'madeira');
    this.guardar(tipo, g, cor);
  }

  /** Mancha de contato no piso, com a borda macia sempre do mesmo tamanho. */
  contato([x0, z0, x1, z1]: Rect, borda = 0.15): void {
    const [a, b, c, d] = [X(Math.min(x0, x1)), Z(Math.min(z0, z1)), X(Math.max(x0, x1)), Z(Math.max(z0, z1))];
    const g = new PlaneGeometry(1, 1, 3, 3).toNonIndexed();
    const pos = g.getAttribute('position');
    const uv = g.getAttribute('uv');
    const dentro = 0.07;
    const eixo = (t: number, i: number, f: number) =>
      t < 0.1 ? i - borda : t < 0.5 ? Math.min(i + dentro, (i + f) / 2) : t < 0.9 ? Math.max(f - dentro, (i + f) / 2) : f + borda;
    const corte = (t: number) => (t < 0.1 ? 0 : t < 0.5 ? 0.42 : t < 0.9 ? 0.58 : 1);
    // A altura muda um fio por mancha para uma não piscar em cima da outra.
    const y = 0.004 + (this.pecas.get('contato')?.length ?? 0) * 0.00008;
    for (let i = 0; i < pos.count; i++) {
      const [u, v] = [uv.getX(i), 1 - uv.getY(i)];
      pos.setXYZ(i, eixo(u, a, c), y, eixo(v, b, d));
      uv.setXY(i, corte(u), corte(v));
    }
    this.guardar('contato', g);
  }

  private guardar(tipo: Tipo, g: BufferGeometry, cor = '#FFFFFF'): void {
    const n = g.getAttribute('position').count;
    const c = new Color(cor);
    const cores = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(cores, i * 3);
    g.setAttribute('color', new BufferAttribute(cores, 3));
    g.setAttribute('aGrupo', new BufferAttribute(new Float32Array(n).fill(this.grupo), 1));
    g.clearGroups();
    const lista = this.pecas.get(tipo);
    if (lista) lista.push(g);
    else this.pecas.set(tipo, [g]);
  }

  /** Transforma as peças em malhas prontas e esvazia a lista. */
  fechar(m: Materiais): Group {
    const raiz = new Group();
    for (const [tipo, lista] of this.pecas) {
      const g = mergeGeometries(lista);
      if (!g) throw new Error(`Não deu para juntar ${tipo}`);
      lista.forEach((x) => x.dispose());
      const malha = new Mesh(g, m[tipo]);
      malha.name = tipo;
      malha.frustumCulled = false; // o shader move os grupos: a caixa calculada não vale
      malha.customDepthMaterial = m.profundidade;
      const semSombra = tipo === 'contato' || tipo === 'vidro' || tipo.startsWith('luz');
      malha.castShadow = !semSombra;
      malha.receiveShadow = !semSombra;
      if (tipo === 'contato') malha.renderOrder = 1;
      if (tipo === 'vidro') malha.renderOrder = 3;
      raiz.add(malha);
    }
    this.pecas.clear();
    return raiz;
  }
}

/** Textura em escala real, sem esticar. Na madeira, o veio corre no lado mais comprido. */
function uvPeloMundo(g: BufferGeometry, metros: number, veio: boolean): void {
  const pos = g.getAttribute('position');
  const nor = g.getAttribute('normal');
  g.computeBoundingBox();
  const t = g.boundingBox!.getSize(new Vector3());
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const p = [pos.getX(i), pos.getY(i), pos.getZ(i)] as const;
    const n = [Math.abs(nor.getX(i)), Math.abs(nor.getY(i)), Math.abs(nor.getZ(i))] as const;
    const plano = n[0] > n[1] && n[0] > n[2] ? 0 : n[1] > n[2] ? 1 : 2;
    let [a, b] = [0, 1, 2].filter((e) => e !== plano) as [number, number];
    const lado = [t.x, t.y, t.z];
    if (veio && lado[b]! > lado[a]!) [a, b] = [b, a];
    uv[i * 2] = p[a]! / metros;
    uv[i * 2 + 1] = p[b]! / (veio ? metros / 2 : metros);
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
}
