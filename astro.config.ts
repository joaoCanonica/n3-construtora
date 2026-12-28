import { defineConfig, fontProviders } from 'astro/config';
import { publico } from './src/config/campo.ts';
import { empresa } from './src/config/empresa.ts';
import sistema from './src/integrations/sistema.ts';
import trava from './src/integrations/trava.ts';

const dominio = publico(empresa.dominio);

export default defineConfig({
  ...(dominio && { site: dominio }),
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
