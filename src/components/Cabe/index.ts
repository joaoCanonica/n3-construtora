import type { Cena } from './cena.ts';
import { pintarFachada } from './fachada.ts';
import { andamento, ceuEm, horaEm, lerHex, limitar, PARADAS, paradaEm, periodo, relogio, SAIDA } from './horas.ts';

/** Abertura da home. Sem a classe "vivo" (movimento reduzido ou sem JS) o HTML já está completo e nada roda aqui. */
export function iniciarCabe(raiz: HTMLElement): void {
  if (!raiz.classList.contains('vivo')) return;

  const achar = <T extends HTMLElement>(s: string): T => {
    const e = raiz.querySelector<T>(s);
    if (!e) throw new Error(`Abertura sem ${s}`);
    return e;
  };
  const tela = achar('.cena');
  const imagem = achar<HTMLImageElement>('.planta img');
  const fachada = achar('.fachada');
  const mostrador = achar('.relogio .numero');
  const ambiente = achar('.relogio span');
  const fim = achar('.fim');
  const passos = [...raiz.querySelectorAll<HTMLElement>('.passo')];
  const horas = [...raiz.querySelectorAll<HTMLAnchorElement>('.horas a')];

  const estilo = getComputedStyle(document.documentElement);
  const token = (nome: string) => lerHex(estilo.getPropertyValue(`--${nome}`));
  const cores = { manha: token('manha'), dia: token('dia'), tarde: token('tarde'), noite: token('noite') };

  let cena: Cena | null = null;
  let atual = -1;
  let quadro = 0;
  let ultimo = 0;
  let visivel = true;
  let w = 0;
  let h = 0;
  let topo = 0;
  let curso = 1;

  const medir = () => {
    w = tela.clientWidth;
    h = tela.clientHeight;
    topo = raiz.getBoundingClientRect().top + scrollY;
    curso = raiz.offsetHeight - h;
  };
  const progresso = () => limitar((scrollY - topo) / curso);

  function pintar(p: number): void {
    const hora = horaEm(p);
    const parada = paradaEm(p);
    const saindo = p > SAIDA.inicio;

    raiz.style.setProperty('--ceu', `rgb(${ceuEm(hora, cores).join(' ')})`);
    const cor = periodo(hora);
    if (raiz.dataset['hora'] !== cor) {
      raiz.dataset['hora'] = cor;
      document.dispatchEvent(new Event('n3:hora'));
    }

    passos.forEach((s, i) => {
      const { de, ate } = PARADAS[i]!;
      s.classList.toggle('on', p >= de && p < ate);
    });
    const texto = relogio(hora);
    if (mostrador.textContent !== texto) mostrador.textContent = texto;
    const lugar = passos[parada]?.dataset['ambiente'] ?? '';
    if (ambiente.textContent !== lugar) ambiente.textContent = lugar;
    horas.forEach((a, i) => {
      a.style.setProperty('--p', String(andamento(p, i)));
      if (i === parada && !saindo) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });

    raiz.classList.toggle('saindo', saindo);
    raiz.classList.toggle('perto', p > 0.4); // a imagem da fachada só baixa daqui em diante
    fim.classList.toggle('on', p > SAIDA.fim - 0.01);
    fachada.style.visibility = p > SAIDA.troca ? 'visible' : 'hidden';
    if (p > SAIDA.troca) pintarFachada(fachada, p, w, h);
    if (p < SAIDA.coberto) cena?.desenhar(p, hora, w, h);
  }

  function andar(agora: number): void {
    quadro = 0;
    const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 0.016;
    ultimo = agora;
    const alvo = progresso();
    const falta = alvo - atual;
    // Segue a rolagem com um leve atraso. Salto grande vai direto.
    atual = atual < 0 || Math.abs(falta) > 0.3 || Math.abs(falta) < 0.0002 ? alvo : atual + falta * (1 - Math.exp(-dt * 9));
    const emEntrada = cena?.avancar(dt) ?? false;
    pintar(atual);
    if (atual !== alvo || emEntrada) pedir();
    else ultimo = 0;
  }
  const pedir = () => {
    if (!quadro && visivel) quadro = requestAnimationFrame(andar);
  };

  const irPara = (i: number, suave = true) => {
    const p = PARADAS[i]!.p;
    scrollTo({ top: topo + p * curso, behavior: suave ? 'smooth' : 'instant' });
  };
  horas.forEach((a, i) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      irPara(i);
    }),
  );
  // Tab leva a um botão que ainda não está na tela: a rolagem acompanha o foco.
  passos.forEach((s, i) =>
    s.addEventListener('focusin', () => {
      if (!s.classList.contains('on')) irPara(i, false);
    }),
  );
  fim.addEventListener('focusin', () => {
    if (!fim.classList.contains('on')) scrollTo({ top: topo + 0.98 * curso, behavior: 'instant' });
  });

  addEventListener('scroll', pedir, { passive: true });
  new ResizeObserver(() => {
    medir();
    cena?.invalidar();
    pedir();
  }).observe(tela);
  new IntersectionObserver(([e]) => {
    visivel = e?.isIntersecting ?? true;
    pedir();
  }).observe(raiz);

  medir();
  atual = progresso();
  pintar(atual);

  // Link direto para uma hora (/#amigos). O navegador procura o texto, que está preso na tela: quem acha o lugar é a rolagem.
  const seguirAncora = () => {
    const i = passos.findIndex((s) => `#${s.id}` === location.hash);
    if (i >= 0) irPara(i, false);
  };
  addEventListener('hashchange', seguirAncora);
  if (location.hash) {
    seguirAncora();
    addEventListener('load', () => requestAnimationFrame(seguirAncora), { once: true });
  }

  depoisDoLcp(async () => {
    if (!temPlacaDeVideo()) return;
    try {
      const { montarCena } = await import('./cena.ts');
      const nova = await montarCena(tela, () => {
        // O navegador tomou o WebGL de volta: a planta reassume o lugar.
        raiz.classList.remove('com3d');
        cena = null;
      });
      if (!nova) return;
      cena = nova;
      const naTela = imagem.getBoundingClientRect().height;
      cena.entrar(atual < 0.02 ? naTela : 0, h);
      cena.desenhar(atual, horaEm(atual), w, h);
      raiz.classList.add('com3d');
      pedir();
      addEventListener('pagehide', (e) => {
        if (!e.persisted) cena?.descartar();
      });
      if (import.meta.env.DEV) Object.assign(window, { __cabe: { cena } });
    } catch (erro) {
      console.warn('Abertura sem 3D: a planta fica no lugar.', erro);
    }
  });
}

/** Sem placa de vídeo o navegador desenha o 3D no processador e a página trava. Nesse caso a planta fica, e nada é baixado. */
function temPlacaDeVideo(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  // Nem todo navegador se declara lento. O nome do renderizador entrega quando é o processador que desenha.
  const nome = String(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(nome);
}

/** O Three.js só começa a baixar depois que a página terminou de aparecer e ficou ociosa. */
function depoisDoLcp(fazer: () => void): void {
  let feito = false;
  const uma = () => {
    if (feito) return;
    feito = true;
    removeEventListener('scroll', uma);
    if ('requestIdleCallback' in window) requestIdleCallback(() => fazer(), { timeout: 1500 });
    else setTimeout(fazer, 200);
  };
  const carregou = () => requestAnimationFrame(() => setTimeout(uma, 300));
  if (document.readyState === 'complete') carregou();
  else addEventListener('load', carregou, { once: true });
  addEventListener('scroll', uma, { passive: true, once: true }); // rolou: o LCP já foi contado
}
