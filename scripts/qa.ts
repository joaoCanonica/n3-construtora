/**
 * QA no navegador, contra o build. Antes: pnpm build:previa e pnpm preview --port 4400.
 * Uso: pnpm qa [paginas|abertura|teclado|modos|build]. Sem argumento, roda tudo. As capturas vão para qa/.
 */
import { globSync, mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { chromium, type BrowserContextOptions, type Page } from 'playwright';
import { passos } from '../src/config/cabe.ts';

const BASE = process.env['QA_URL'] ?? 'http://localhost:4400';
const LARGURAS = [390, 768, 1440, 1920];
const ALTURA: Record<number, number> = { 390: 844, 768: 1024, 1440: 900, 1920: 1080 };
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const ROTAS = globSync('dist/client/**/index.html')
  .map((a) => a.replace(/^dist\/client|\/?index\.html$/g, '') || '/')
  .sort();
const falhas: string[] = [];
const falha = (onde: string, o: string) => falhas.push(`${onde}: ${o}`);
const nomeDe = (rota: string) => (rota === '/' ? 'inicio' : rota.slice(1).replaceAll('/', '-'));
const tela = (w: number) => ({ width: w, height: ALTURA[w] ?? 900 });

mkdirSync('qa', { recursive: true });
const navegador = await chromium.launch(process.env['QA_CHROME'] ? { executablePath: process.env['QA_CHROME'] } : {});

async function abrir(rota: string, opcoes: BrowserContextOptions, onde: string): Promise<Page> {
  const ctx = await navegador.newContext(opcoes);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => falha(onde, `erro de JS: ${e.message}`));
  p.on('response', (r) => r.status() >= 400 && falha(onde, `${r.status()} em ${r.url()}`));
  await p.goto(BASE + rota, { waitUntil: 'load' });
  return p;
}

const sobra = (p: Page) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

/** Toda página nas quatro larguras: rolagem lateral, axe, links e captura. */
async function paginas() {
  const links = new Set<string>();
  await Promise.all(
    LARGURAS.map(async (w) => {
      for (const rota of ROTAS) {
        const onde = `${rota} em ${w}`;
        const p = await abrir(rota, { viewport: tela(w), reducedMotion: 'reduce' }, onde);
        const altura = await p.evaluate(() => document.body.scrollHeight);
        for (let y = 0; y < altura; y += 700) {
          await p.evaluate((y) => scrollTo(0, y), y);
          await p.waitForTimeout(40);
        }
        await p.evaluate(() => document.querySelectorAll('main details').forEach((d) => d.setAttribute('open', '')));
        await p.waitForLoadState('networkidle');
        if ((await sobra(p)) > 0) falha(onde, 'rolagem lateral');
        await p.evaluate(axe);
        const erros = await p.evaluate(async () => {
          const r = await (window as unknown as { axe: { run(): Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe.run();
          return r.violations.map((v) => `${v.id} (${v.impact}) em ${v.nodes[0]?.target}`);
        });
        for (const e of erros) falha(onde, `axe: ${e}`);
        for (const l of await p.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''))) links.add(l);
        await p.evaluate(() => scrollTo(0, 0));
        await p.waitForTimeout(250);
        await p.screenshot({ path: `qa/${nomeDe(rota)}-${w}.png`, fullPage: true });
        await p.context().close();
      }
    }),
  );
  await Promise.all([...links].map(async (l) => (await fetch(BASE + l)).ok || falha('links', `${l} não abre`)));
  console.log(`páginas: ${ROTAS.length} x ${LARGURAS.length} larguras, ${links.size} links`);
}

/** As seis horas da abertura, com o 3D ligado. */
async function abertura() {
  await Promise.all(
    LARGURAS.map(async (w) => {
      const ctx = await navegador.newContext({ viewport: tela(w) });
      // Servidor sem placa de vídeo: o site ficaria na planta. Aqui o 3D liga assim mesmo, para conferir.
      await ctx.addInitScript(() => {
        const original = WebGL2RenderingContext.prototype.getParameter;
        WebGL2RenderingContext.prototype.getParameter = function (this: WebGL2RenderingContext, p: number) {
          return p === 37446 ? 'Placa de teste' : original.call(this, p); // UNMASKED_RENDERER_WEBGL
        };
      });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => falha(`abertura em ${w}`, `erro de JS: ${e.message}`));
      await p.goto(BASE, { waitUntil: 'load' });
      await p.waitForSelector('.cabe.com3d', { timeout: 45_000 }).catch(() => falha(`abertura em ${w}`, 'o 3D não ligou'));
      for (const [i, passo] of passos.entries()) {
        await p.locator(`.horas a[href="#${passo.id}"]`).click();
        // Sem placa de vídeo a rolagem demora. Espera chegar, e só então a câmera e a luz assentarem.
        await p
          .waitForFunction((id) => document.querySelector('.passo.on')?.id === id, passo.id, { timeout: 15_000 })
          .catch(() => falha(`abertura em ${w}`, `clique em ${passo.id} não chegou`));
        await p.waitForTimeout(2500);
        const ativo = await p.locator('.passo.on').getAttribute('id');
        if (ativo !== passo.id) falha(`abertura em ${w}`, `clique em ${passo.id} passou para ${ativo}`);
        if ((await sobra(p)) > 0) falha(`abertura em ${w}`, 'rolagem lateral');
        await p.screenshot({ path: `qa/abertura-${w}-${i + 1}-${passo.id}.png` });
      }
      await ctx.close();
    }),
  );
  console.log(`abertura: ${passos.length} horas x ${LARGURAS.length} larguras`);
}

/** Percorre cada página só com Tab: tudo se alcança, o foco se vê e não fica atrás do topo. */
async function teclado() {
  const conta = async (w: number) => {
    let paradas = 0;
    // A home entra duas vezes: parada e com a cena presa na tela.
    for (const [rota, movimento] of [...ROTAS.map((r) => [r, 'reduce'] as const), ['/', 'no-preference'] as const]) {
      const onde = `teclado em ${rota}, ${w}${movimento === 'reduce' ? '' : ', com movimento'}`;
      const p = await abrir(rota, { viewport: tela(w), reducedMotion: movimento }, onde);
      const vistos = new Set<string>();
      for (let i = 0; i < 160; i++) {
        await p.keyboard.press('Tab');
        await p.waitForTimeout(12);
        const ler = () => p.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const alvo = el.matches('input[type=radio], input[type=checkbox]') ? (el.closest('label') ?? el) : el;
          const r = alvo.getBoundingClientRect();
          const s = getComputedStyle(el);
          const chave = (el.dataset['qa'] ??= String(Math.random()));
          const topo = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return {
            chave,
            nome: `${el.tagName.toLowerCase()} "${(el.innerText || el.getAttribute('aria-label') || el.id).trim().slice(0, 40)}"`,
            anel: (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none',
            fora: r.bottom < 0 || r.top > innerHeight || r.width === 0,
            coberto: !!topo?.closest('header') && !el.closest('header'),
          };
        });
        let f = await ler();
        // Rolagem ou transição em andamento: espera assentar e mede de novo.
        for (let t = 0; t < 8 && f && (f.fora || f.coberto); t++) {
          await p.waitForTimeout(150);
          f = await ler();
        }
        if (!f || vistos.has(f.chave)) break;
        vistos.add(f.chave);
        if (!f.anel) falha(onde, `foco invisível em ${f.nome}`);
        if (f.fora) falha(onde, `foco fora da tela em ${f.nome}`);
        if (f.coberto) falha(onde, `foco atrás do topo em ${f.nome}`);
      }
      const faltam = await p.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('a[href], button, input, summary, select, textarea')]
          .filter((e) => !e.dataset['qa'] && e.tabIndex >= 0 && e.checkVisibility({ visibilityProperty: true }) && !(e as HTMLButtonElement).disabled)
          .filter((e) => !(e instanceof HTMLInputElement && e.type === 'radio'))
          .map((e) => (e.innerText || e.id).trim().slice(0, 40)),
      );
      if (faltam.length) falha(onde, `Tab não alcança: ${faltam.slice(0, 5).join(', ')}`);
      paradas += vistos.size;
      await p.context().close();
    }
    return paradas;
  };
  const total = await Promise.all([390, 1440].map(conta));
  console.log(`teclado: ${total.join(' + ')} paradas`);
}

/** Movimento reduzido, sem WebGL e sem JS: a planta e todos os textos continuam lá. */
async function modos() {
  const casos: [string, BrowserContextOptions, boolean][] = [
    ['movimento reduzido', { reducedMotion: 'reduce' }, false],
    ['sem WebGL', {}, true],
    ['sem JS', { javaScriptEnabled: false }, false],
  ];
  await Promise.all(
    casos.flatMap(([modo, opcoes, semGl]) =>
      [390, 1440].map(async (w) => {
        const onde = `${modo} em ${w}`;
        const ctx = await navegador.newContext({ ...opcoes, viewport: tela(w) });
        if (semGl) {
          await ctx.addInitScript(() => {
            const original = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, tipo: string, ...r: unknown[]) {
              return tipo.startsWith('webgl') ? null : (original as (...a: unknown[]) => unknown).call(this, tipo, ...r);
            } as typeof original;
          });
        }
        const p = await ctx.newPage();
        const tresd: string[] = [];
        p.on('pageerror', (e) => falha(onde, `erro de JS: ${e.message}`));
        p.on('request', (r) => /cena|three|montagem/i.test(r.url()) && tresd.push(r.url()));
        await p.goto(BASE, { waitUntil: 'networkidle' });
        await p.waitForTimeout(1200);
        if (await p.locator('.cabe canvas').count()) falha(onde, 'o canvas apareceu');
        if (!(await p.locator('.cabe .planta img').first().isVisible())) falha(onde, 'a planta não aparece');
        if (tresd.length) falha(onde, 'baixou o 3D à toa');
        for (const passo of passos) {
          await p.goto(`${BASE}/#${passo.id}`);
          if (semGl) await p.waitForTimeout(900);
          const titulo = p.locator(`#${passo.id} :is(h1, h2)`);
          if (!(await titulo.isVisible()) || (await titulo.evaluate((e) => getComputedStyle(e.parentElement ?? e).opacity)) !== '1') {
            falha(onde, `"${passo.titulo}" não aparece`);
          }
        }
        await p.screenshot({ path: `qa/modo-${modo.replaceAll(' ', '-')}-${w}.png` });
        await ctx.close();
      }),
    ),
  );
  console.log('modos: movimento reduzido, sem WebGL e sem JS');
}

/** Palavras que não podem sair e o peso da home sem o 3D. */
async function build() {
  const proibido = /garantid|70 mil|100 mil|(?<![-\d])40\s?%|sonho|excelência|março|abril de 2027|AggregateRating/gi;
  const arquivos = globSync('dist/client/**/*.{html,txt,xml,js}');
  for (const a of arquivos) {
    const texto = readFileSync(a, 'utf8');
    for (const m of texto.matchAll(proibido)) falha(a, `"${texto.slice(Math.max(0, m.index - 30), m.index + 30)}"`);
    for (const m of texto.matchAll(/(.{0,8})abril(.{0,9})/gi)) if (!m[0].includes('28 de abril de 2025')) falha(a, `abril fora do marco: "${m[0]}"`);
  }
  const pesos = await Promise.all(
    [390, 1440].map(async (w) => {
      const ctx = await navegador.newContext({ viewport: tela(w), reducedMotion: 'reduce', deviceScaleFactor: w < 500 ? 3 : 1 });
      const p = await ctx.newPage();
      const corpos: Promise<[string, number]>[] = [];
      p.on('response', (r) => {
        const texto = /text|javascript|json|svg/.test(r.headers()['content-type'] ?? '');
        corpos.push(r.body().then((b) => [new URL(r.url()).pathname, texto ? gzipSync(b).length : b.length] as [string, number], () => [r.url(), 0]));
      });
      await p.goto(BASE, { waitUntil: 'networkidle' });
      const inicial = corpos.length;
      const altura = await p.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y < altura; y += 600) {
        await p.evaluate((y) => scrollTo(0, y), y);
        await p.waitForTimeout(60);
      }
      await p.waitForLoadState('networkidle');
      const todos = await Promise.all(corpos);
      const kb = (l: [string, number][]) => Math.round(l.reduce((s, [, n]) => s + n, 0) / 1024);
      const js = kb(todos.slice(0, inicial).filter(([u]) => u.endsWith('.js')));
      await ctx.close();
      if (kb(todos) >= 900) falha(`home em ${w}`, `${kb(todos)} KB sem o 3D`);
      if (js >= 35) falha(`home em ${w}`, `${js} KB de JS inicial`);
      return `${w}: ${kb(todos.slice(0, inicial))} KB ao abrir, ${kb(todos)} KB até o fim, JS ${js} KB`;
    }),
  );
  console.log(`build: ${arquivos.length} arquivos lidos. Home sem 3D, ${pesos.join(' · ')}`);
}

const partes = { build, modos, teclado, paginas, abertura };
const pedida = process.argv[2];
if (pedida && !(pedida in partes)) throw new Error(`Parte desconhecida: ${pedida}. Use ${Object.keys(partes).join(', ')}`);
for (const [nome, parte] of Object.entries(partes)) if (!pedida || pedida === nome) await parte();
await navegador.close();

const unicas = [...new Set(falhas)];
console.log(unicas.length ? `\n${unicas.length} falhas\n${unicas.map((f) => `  - ${f}`).join('\n')}` : '\nsem falhas');
process.exit(unicas.length ? 1 : 0);
