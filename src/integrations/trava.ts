import { readFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';
import { AstroError } from 'astro/errors';
import { empreendimentos } from '../config/empreendimentos.ts';
import { empresa } from '../config/empresa.ts';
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
        const todas = reunir({ empresa, empreendimentos, midia });
        const avisos = todas.filter((p) => p.s === 'aviso');
        const bloqueantes = todas.filter((p) => p.s === 'bloqueante');
        for (const p of avisos) logger.warn(`aviso: ${p.onde}. ${p.motivo}`);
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
