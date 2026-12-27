import { defineConfig } from 'astro/config';
import { publico } from './src/config/campo.ts';
import { empresa } from './src/config/empresa.ts';
import trava from './src/integrations/trava.ts';

const dominio = publico(empresa.dominio);

export default defineConfig({
  ...(dominio && { site: dominio }),
  integrations: [trava()],
});
