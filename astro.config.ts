import node from '@astrojs/node';
import vercel from '@astrojs/vercel';
import { defineConfig, fontProviders } from 'astro/config';
import { publico } from './src/config/campo.ts';
import { empresa } from './src/config/empresa.ts';
import sistema from './src/integrations/sistema.ts';
import trava from './src/integrations/trava.ts';
import { enderecoDoSite } from './src/lib/ambiente.ts';

const site = enderecoDoSite(publico(empresa.dominio));

export default defineConfig({
  ...(site && { site }),
  // Tudo é estático, menos o envio do cadastro do corretor. Fora da Vercel, o Node roda a mesma rota.
  adapter: process.env['VERCEL'] ? vercel() : node({ mode: 'standalone' }),
  integrations: [trava(), sistema()],
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Alegreya Sans',
      cssVariable: '--fonte-alegreya',
      // A reserva automática sai mais larga e quebra o título em uma linha a mais. As nossas estão em global.css.
      optimizedFallbacks: false,
      fallbacks: ['Reserva Arial', 'Reserva Roboto', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource/alegreya-sans/files/alegreya-sans-latin-300-normal.woff2'],
            weight: 300,
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Red Hat Text',
      cssVariable: '--fonte-red-hat',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/red-hat-text/files/red-hat-text-latin-wght-normal.woff2'],
            weight: '300 700',
            style: 'normal',
          },
        ],
      },
    },
  ],
});
