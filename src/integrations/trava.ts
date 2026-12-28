import { readFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';
import { AstroError } from 'astro/errors';
import { dados } from '../config/dados.ts';
import { ehPrevia } from '../lib/ambiente.ts';
import { manifestoMidia } from '../lib/manifesto.ts';
import { reunir } from '../lib/pendencias.ts';

/** Build de produção não sai com dado bloqueante. */
export default function trava(): AstroIntegration {
  let manifesto: URL;
  return {
    name: 'n3-trava',
    hooks: {
      'astro:config:done': ({ config }) => {
        manifesto = new URL('media.manifest.json', config.root);
      },
      'astro:build:start': async ({ logger }) => {
        const midia = manifestoMidia.parse(JSON.parse(await readFile(manifesto, 'utf8')));
        const todas = reunir({ ...dados, midia });
        const avisos = todas.filter((p) => p.s === 'aviso');
        const bloqueantes = todas.filter((p) => p.s === 'bloqueante');
        for (const p of avisos) logger.warn(`aviso: ${p.onde}. ${p.motivo}`);
        if (process.env['VERCEL_ENV'] === 'production' && !process.env['RESEND_API_KEY']) {
          logger.warn('RESEND_API_KEY não está na Vercel. O cadastro do corretor vai só pelo WhatsApp, sem e-mail');
        }
        if (!bloqueantes.length) return;

        const lista = bloqueantes.map((p) => `  - ${p.onde}: ${p.motivo}`).join('\n');
        if (ehPrevia()) {
          logger.warn(`Prévia com noindex. Bloqueantes: ${bloqueantes.length}\n${lista}`);
          return;
        }
        throw new AstroError(
          `Build de produção parado: ${bloqueantes.length} dados bloqueantes\n${lista}`,
          'Corrija em src/config ou media.manifest.json. Para mostrar o site antes disso, use pnpm build:previa.',
        );
      },
    },
  };
}
