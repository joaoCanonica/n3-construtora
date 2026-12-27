import {
  ACESFilmicToneMapping,
  Mesh,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { CAMPO, distanciaDaPlanta, vistaEm } from './camera.ts';
import { ehEstreita } from './fachada.ts';
import { mistura, suave, trecho } from './horas.ts';
import { criarLuz, pendurarLampadas } from './luz.ts';
import { criarMateriais, uGrupos } from './materiais.ts';
import { Montagem } from './montagem.ts';
import { mobiliarBanheiro, mobiliarCozinha, mobiliarQuarto, mobiliarSala } from './moveis.ts';
import { criarPiso, criarPortas, erguerParedes, fecharQuarto, geometriaDoChao, geometriaDoPiso } from './planta.ts';

export type Cena = {
  desenhar(p: number, hora: number, w: number, h: number): void;
  /** Começa a passagem da planta vista de cima para o 3D. Altura 0: pula a passagem. */
  entrar(alturaDaPlanta: number, alturaDaTela: number): void;
  /** Avança a passagem. Devolve true enquanto ela não terminou. */
  avancar(dt: number): boolean;
  invalidar(): void;
  descartar(): void;
  chamadas(): number;
};

/** Devolve a vez ao navegador entre uma etapa e outra, para a página não travar enquanto monta. */
const respiro = () => new Promise<void>((ok) => setTimeout(ok, 0));

/** Reflexo leve do porcelanato: mais forte de lado do que de cima, e borrado. */
const REFLEXO = {
  name: 'Porcelanato',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
  },
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vOlhar;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 mundo = modelMatrix * vec4(position, 1.0);
      vOlhar = cameraPosition - mundo.xyz;
      gl_Position = projectionMatrix * viewMatrix * mundo;
    }`,
  fragmentShader: `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    varying vec4 vUv;
    varying vec3 vOlhar;
    void main() {
      vec2 uv = vUv.xy / vUv.w;
      vec4 soma = vec4(0.0);
      for (int x = -1; x <= 1; x++)
        for (int y = -1; y <= 1; y++) soma += texture2D(tDiffuse, uv + vec2(float(x), float(y)) * 0.0022);
      soma /= 9.0;
      float raso = 1.0 - max(0.0, normalize(vOlhar).y);
      float forca = (0.10 + 0.5 * pow(raso, 2.6)) * soma.a;
      gl_FragColor = vec4(soma.rgb / max(soma.a, 0.001) * color, forca);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export async function montarCena(tela: HTMLElement, aoPerder: () => void): Promise<Cena | null> {
  const estreita = ehEstreita(tela.clientWidth);
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  let r: WebGLRenderer;
  try {
    r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null; // sem WebGL: a planta já está na tela, com todos os textos
  }
  r.info.autoReset = false; // o reflexo desenha dentro do desenho: conta tudo junto
  r.setClearColor(0x000000, 0); // o céu é o fundo da página
  r.shadowMap.enabled = true;
  r.shadowMap.autoUpdate = false;
  r.toneMapping = ACESFilmicToneMapping;
  r.toneMappingExposure = 0.98;

  const s = new Scene();
  const camera = new PerspectiveCamera(CAMPO, 1, 0.08, 70);
  const m = criarMateriais();
  await respiro();

  const pmrem = new PMREMGenerator(r);
  const sala = new RoomEnvironment();
  const ambiente = pmrem.fromScene(sala, 0.04);
  s.environment = ambiente.texture;
  sala.dispose();
  pmrem.dispose();
  await respiro();

  const luz = criarLuz(m, estreita);
  const piso = criarPiso(estreita);
  s.add(luz.grupo, piso);
  await respiro();

  const o = new Montagem();
  erguerParedes(o);
  pendurarLampadas(o);
  await respiro();
  mobiliarQuarto(o);
  mobiliarBanheiro(o);
  await respiro();
  mobiliarCozinha(o);
  await respiro();
  const { notebook } = mobiliarSala(o);
  fecharQuarto(o);
  await respiro();
  const loft = o.fechar(m);
  const portas = criarPortas(m);
  const chao = new Mesh(geometriaDoChao(), new ShadowMaterial({ opacity: 0.2 }));
  chao.position.y = -0.17;
  chao.receiveShadow = true;
  s.add(loft, portas.entrada, portas.quarto, portas.banheiro, chao);

  // No celular o brilho do piso vem só do ambiente: o reflexo custaria desenhar a cena duas vezes.
  let reflexo: Reflector | null = null;
  if (!estreita) {
    reflexo = new Reflector(geometriaDoPiso(), {
      textureWidth: 1024,
      textureHeight: 640,
      multisample: 0,
      color: 0xffffff,
      shader: REFLEXO,
    });
    reflexo.rotation.x = -Math.PI / 2;
    reflexo.position.y = 0.0025;
    reflexo.renderOrder = 0.5;
    const mat = reflexo.material as ShadowMaterial;
    mat.transparent = true;
    mat.depthWrite = false;
    s.add(reflexo);
  }

  uGrupos.value.fill(1); // compila com tudo visível
  await r.compileAsync(s, camera);
  await respiro();
  tela.querySelector('.planta')?.after(canvas);

  let tamanho = '';
  let densidade = Math.min(devicePixelRatio, 1.75);
  let sombra = '';
  let entrada = 1;
  let distPlanta = 20;
  let lentos = 0;

  const { chegadas } = o;
  const paraDescartar = [loft, piso, chao, ...Object.values(portas)];

  function desenhar(p: number, hora: number, w: number, h: number): void {
    const novo = `${w}x${h}@${densidade}`;
    if (novo !== tamanho) {
      tamanho = novo;
      r.setPixelRatio(densidade);
      r.setSize(w, h, false);
      camera.aspect = w / h;
    }

    const acesas = luz.acertar(hora);
    s.environmentIntensity = mistura(0.4, 0.09, trecho(hora, 17.8, 20));
    chao.material.opacity = mistura(0.16, 0.42, acesas);

    const g = uGrupos.value;
    for (let i = 0; i < chegadas.length; i++) {
      const { p: inicio, duracao } = chegadas[i]!;
      const t = trecho(p, inicio, inicio + duracao);
      g[i * 2] = Math.pow(1 - t, 3) * 0.9;
      g[i * 2 + 1] = t;
    }
    if (p > 0.52) g[notebook * 2 + 1] = 0;
    portas.entrada.rotation.y =
      suave(trecho(p, 0.385, 0.43)) * (1 - suave(trecho(p, 0.47, 0.505))) * 1.25;
    portas.quarto.rotation.y = mistura(-1.35, 0, suave(trecho(p, 0.69, 0.75)));

    // A sombra só é refeita quando o sol, um móvel ou uma porta mudou.
    const estado = `${hora.toFixed(3)}|${g.slice(0, chegadas.length * 2).join()}|${portas.entrada.rotation.y}|${portas.quarto.rotation.y}`;
    if (estado !== sombra) {
      sombra = estado;
      r.shadowMap.needsUpdate = true;
    }

    const v = vistaEm(p, w, h, entrada, distPlanta);
    camera.position.set(...v.posicao);
    camera.setViewOffset(w, h, v.desvio[0] * w, v.desvio[1] * h, w, h);
    camera.lookAt(...v.alvo);
    r.info.reset();
    r.render(s, camera);
  }

  const perdeu = (e: Event) => {
    e.preventDefault();
    aoPerder();
  };
  canvas.addEventListener('webglcontextlost', perdeu);

  return {
    desenhar,
    entrar(alturaDaPlanta, alturaDaTela) {
      if (!alturaDaPlanta) return;
      entrada = 0;
      distPlanta = distanciaDaPlanta(alturaDaPlanta, alturaDaTela);
    },
    avancar(dt) {
      // Aparelho lento: baixa a resolução antes de perder fluidez.
      lentos = dt > 0.03 ? lentos + 1 : Math.max(0, lentos - 0.5);
      if (lentos > 14 && densidade > 1) {
        densidade = Math.max(1, densidade - 0.375);
        lentos = 0;
      }
      if (entrada >= 1) return false;
      entrada = Math.min(1, entrada + dt / 1.8);
      return entrada < 1;
    },
    invalidar() {
      tamanho = '';
    },
    chamadas: () => r.info.render.calls,
    descartar() {
      canvas.removeEventListener('webglcontextlost', perdeu);
      for (const raiz of paraDescartar) raiz.traverse((x) => x instanceof Mesh && x.geometry.dispose());
      for (const x of Object.values(m)) {
        if ('map' in x) x.map?.dispose();
        x.dispose();
      }
      const mp = piso.material as (typeof m)['madeira'];
      mp.map?.dispose();
      mp.dispose();
      chao.material.dispose();
      reflexo?.geometry.dispose();
      reflexo?.dispose();
      ambiente.dispose();
      luz.sol.shadow.dispose();
      r.dispose();
      canvas.remove();
    },
  };
}
