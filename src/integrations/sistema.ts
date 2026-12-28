import type { AstroIntegration } from 'astro';

/** /_sistema mostra os componentes. A rota só existe no servidor de desenvolvimento. */
export default function sistema(): AstroIntegration {
  return {
    name: 'n3-sistema',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (command === 'dev') {
          injectRoute({ pattern: '/_sistema', entrypoint: './src/sistema/Sistema.astro' });
        }
      },
    },
  };
}
