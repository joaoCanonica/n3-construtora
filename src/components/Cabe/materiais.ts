import {
  CanvasTexture,
  Color,
  DoubleSide,
  type Material,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  type WebGLProgramParametersWithUniforms,
} from 'three';

/** Cores dos objetos do loft. São de material, não de interface: por isso ficam fora dos tokens. */
export const COR = {
  parede: '#EFEBE3',
  corte: '#1E2B28',
  branco: '#F6F4EF',
  linho: '#EDE7DA',
  manta: '#8E9A8C',
  sofa: '#BFBFB8',
  preto: '#1A1C1C',
  inox: '#B9BDBD',
  folha: '#4A7550',
  folhaClara: '#6B9268',
  barro: '#B4623F',
  ouro: '#C09A54',
  verde: '#24483F',
  vinho: '#7D2233',
} as const;

export type Tipo =
  | 'fosco'
  | 'liso'
  | 'metal'
  | 'tecido'
  | 'madeira'
  | 'marmore'
  | 'tapete'
  | 'vidro'
  | 'tela'
  | 'luzSala'
  | 'luzQuarto'
  | 'contato';

export const MAX_GRUPOS = 32;
/** x: altura de onde o móvel vem. y: quanto ele já chegou (0 = ainda não existe). */
export const uGrupos = { value: new Float32Array(MAX_GRUPOS * 2) };

/** Sorteio com semente: a cena sai igual em toda visita. */
let semente = 7;
export const sorteio = (): number => (semente = (semente * 16807) % 2147483647) / 2147483647;

function tela(w: number, h: number, desenho: (c: CanvasRenderingContext2D) => void): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  if (!c) throw new Error('Canvas 2D indisponível');
  desenho(c);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

const veio = (c: CanvasRenderingContext2D, x: number, y: number, passos: number, dx: number, dy: number) => {
  c.beginPath();
  c.moveTo(x, y);
  for (let i = 0; i < passos; i++) {
    const [px, py] = [x, y];
    x += dx * (0.4 + sorteio()) + (sorteio() - 0.5) * 26;
    y += dy * (0.4 + sorteio()) + (sorteio() - 0.5) * 26;
    c.quadraticCurveTo(px + (sorteio() - 0.5) * 24, py + (sorteio() - 0.5) * 24, x, y);
  }
  c.stroke();
};

const marmore = () =>
  tela(512, 512, (c) => {
    c.fillStyle = '#F2F0EC';
    c.fillRect(0, 0, 512, 512);
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const [x, y] = [sorteio() * 512 - 120, sorteio() * 512 - 60];
      for (const [largura, alfa] of [[16, 0.05], [6, 0.1], [1.4, 0.42]] as const) {
        c.strokeStyle = `rgba(98,104,108,${alfa})`;
        c.lineWidth = largura * (0.6 + sorteio() * 0.6);
        veio(c, x, y, 10, 46, 38);
      }
    }
    for (let i = 0; i < 26; i++) {
      c.strokeStyle = `rgba(120,124,126,${0.08 + sorteio() * 0.14})`;
      c.lineWidth = 0.7;
      veio(c, sorteio() * 512, sorteio() * 512, 5, 26, 30);
    }
  });

const madeira = () =>
  tela(512, 256, (c) => {
    c.fillStyle = '#B08A66';
    c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 190; i++) {
      c.strokeStyle = `rgba(${sorteio() > 0.5 ? '78,48,26' : '224,188,150'},${sorteio() * 0.2})`;
      c.lineWidth = 0.4 + sorteio() * 2.4;
      const y = sorteio() * 256;
      const o = () => y + sorteio() * 12 - 6;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(154, o(), 307, o(), 512, y);
      c.stroke();
    }
  });

const tapete = () =>
  tela(256, 256, (c) => {
    c.fillStyle = '#CBC6BA';
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3600; i++) {
      c.fillStyle = `rgba(${sorteio() > 0.5 ? '255,250,240' : '95,88,76'},.13)`;
      c.fillRect(sorteio() * 256, sorteio() * 256, 7, 1.4);
    }
  });

/** Mancha macia que escurece o piso onde o móvel encosta. */
const contato = () =>
  tela(128, 128, (c) => {
    // Desenha fora da tela e aproveita só a sombra: funciona também no Safari, que não tem filter.
    c.shadowColor = '#000';
    c.shadowBlur = 40;
    c.shadowOffsetX = 256;
    c.fillRect(32 - 256, 32, 64, 64);
  });

export type Rect = readonly [number, number, number, number];

/**
 * Piso inteiro numa textura só: porcelanato de 80 cm, rejunte e a oclusão das paredes já assada.
 * As medidas chegam em px da planta.
 */
export function texturaDoPiso(area: Rect, pxPorMetro: number, paredes: readonly Rect[], tamanho: number) {
  const [x0, z0, x1, z1] = area;
  const k = tamanho / (z1 - z0);
  const t = tela(Math.round((x1 - x0) * k), tamanho, (c) => {
    const lado = 0.8 * pxPorMetro * k;
    const { width: w, height: h } = c.canvas;
    c.lineCap = 'round';
    for (let y = 0; y < h; y += lado) {
      for (let x = 0; x < w; x += lado) {
        c.save();
        c.beginPath();
        c.rect(x, y, lado, lado);
        c.clip();
        const tom = Math.round((sorteio() - 0.5) * 5);
        c.fillStyle = `rgb(${231 + tom},${226 + tom},${215 + tom})`;
        c.fillRect(x, y, lado, lado);
        for (let i = 0; i < 7; i++) {
          c.strokeStyle = `rgba(158,142,116,${0.03 + sorteio() * 0.06})`;
          c.lineWidth = 2 + sorteio() * 14;
          veio(c, x + sorteio() * lado - 30, y + sorteio() * lado - 30, 5, lado * 0.16, lado * 0.14);
        }
        c.restore();
        c.strokeStyle = 'rgba(128,120,106,.5)';
        c.lineWidth = 1.5;
        c.strokeRect(x, y, lado, lado);
      }
    }
    // Oclusão: um halo largo e fraco, outro curto e mais forte no pé da parede.
    c.shadowOffsetX = w * 3;
    for (const [raio, alfa] of [[0.42, 0.3], [0.12, 0.42]] as const) {
      c.shadowBlur = raio * pxPorMetro * k * 2;
      c.shadowColor = `rgba(52,42,30,${alfa})`;
      for (const [a, b, d, e] of paredes) c.fillRect((a - x0) * k - w * 3, (b - z0) * k, (d - a) * k, (e - b) * k);
    }
  });
  t.wrapS = t.wrapT = 1001; // ClampToEdge: a borda não pode puxar o outro lado
  return t;
}

const VERTICE_TOPO = `#include <common>
attribute float aGrupo;
uniform vec2 uGrupos[${MAX_GRUPOS}];
varying float vPe;
varying float vChegou;`;

const verticeCorpo = (minimo: string, parado: boolean) => `#include <begin_vertex>
vec2 grupo = uGrupos[int(aGrupo + 0.5)];
vPe = position.y;
vChegou = grupo.y;
${parado ? '' : 'transformed.y += grupo.x;'}
if (grupo.y <= ${minimo}) transformed = vec3(0.0, -90.0, 0.0);`;

type Ajuste = 'solido' | 'contato' | 'sombra';

/** Todos os móveis de um material são uma malha só. O shader move cada grupo pela tabela uGrupos. */
function animar<M extends Material>(m: M, ajuste: Ajuste = 'solido'): M {
  m.dithering = true; // sem faixas no degradê da luz na parede
  m.onBeforeCompile = (s: WebGLProgramParametersWithUniforms) => {
    s.uniforms['uGrupos'] = uGrupos;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', VERTICE_TOPO)
      .replace('#include <begin_vertex>', verticeCorpo(ajuste === 'sombra' ? '0.2' : '0.0', ajuste === 'contato'));
    if (ajuste === 'sombra') return;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vPe;\nvarying float vChegou;')
      .replace(
        '#include <color_fragment>',
        ajuste === 'contato'
          ? '#include <color_fragment>\ndiffuseColor.a *= vChegou * vChegou;'
          : '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.74, 1.0, smoothstep(0.0, 0.34, vPe));',
      );
  };
  m.customProgramCacheKey = () => `cabe-${ajuste}`;
  return m;
}

export type Materiais = ReturnType<typeof criarMateriais>;

export function criarMateriais() {
  const cor = { vertexColors: true };
  const luz = () => new MeshStandardMaterial({ color: '#FFF3DC', emissive: '#FFCE8A', emissiveIntensity: 0 });
  const superficie: Record<Exclude<Tipo, 'contato'>, MeshStandardMaterial> = {
    fosco: animar(new MeshStandardMaterial({ ...cor, roughness: 0.88 })),
    liso: animar(new MeshStandardMaterial({ ...cor, roughness: 0.32 })),
    metal: animar(new MeshStandardMaterial({ ...cor, roughness: 0.3, metalness: 0.8 })),
    tecido: animar(new MeshStandardMaterial({ ...cor, roughness: 1, side: DoubleSide })),
    madeira: animar(new MeshStandardMaterial({ map: madeira(), roughness: 0.55 })),
    marmore: animar(new MeshStandardMaterial({ map: marmore(), roughness: 0.24 })),
    tapete: animar(new MeshStandardMaterial({ map: tapete(), roughness: 1 })),
    vidro: animar(
      new MeshPhysicalMaterial({ ...cor, transparent: true, opacity: 0.24, roughness: 0.05, depthWrite: false }),
    ),
    tela: animar(new MeshStandardMaterial({ color: '#0B1412', emissive: '#9FC7BB', emissiveIntensity: 0.8 })),
    luzSala: animar(luz()),
    luzQuarto: animar(luz()),
  };
  const sombraDeContato = animar(
    new MeshBasicMaterial({
      map: contato(),
      color: new Color('#2E2418'),
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
    'contato',
  );
  return {
    ...superficie,
    contato: sombraDeContato,
    profundidade: animar(new MeshDepthMaterial({ side: DoubleSide }), 'sombra'),
  };
}
