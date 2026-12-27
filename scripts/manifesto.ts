// Atualiza media.manifest.json. Preserva o que já foi preenchido à mão.
// --conferir: não escreve, só falha se estiver desatualizado.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { manifestoMidia, problemaDaMidia, sincronizar } from '../src/lib/manifesto.ts';

const RAIZ = new URL('../', import.meta.url);
const ARQUIVO = new URL('media.manifest.json', RAIZ);
const PASTAS = ['src/assets', 'public'];
const MIDIA = /\.(avif|gif|jpe?g|mp4|png|webm|webp)$/i; // a marca é SVG e fica fora

const arquivos: string[] = [];
for (const pasta of PASTAS) {
  for (const nome of await readdir(new URL(pasta, RAIZ), { recursive: true })) {
    if (MIDIA.test(nome)) arquivos.push(`${pasta}/${nome.replaceAll('\\', '/')}`);
  }
}

const texto = await readFile(ARQUIVO, 'utf8').catch((erro: NodeJS.ErrnoException) => {
  if (erro.code === 'ENOENT') return '[]';
  throw erro;
});
const itens = sincronizar(manifestoMidia.parse(JSON.parse(texto)), arquivos);
const saida = `${JSON.stringify(itens, null, 2)}\n`;

if (process.argv.includes('--conferir')) {
  if (saida !== texto) {
    console.error('media.manifest.json está desatualizado. Rode pnpm midia');
    process.exitCode = 1;
  }
} else {
  await writeFile(ARQUIVO, saida);
}
const pendentes = itens.filter((i) => problemaDaMidia(i));
console.log(`${itens.length} arquivos no manifesto, ${pendentes.length} a preencher`);
for (const i of pendentes) console.log(`  - ${i.arquivo}: ${problemaDaMidia(i)}`);
