type Env = Record<string, string | undefined>;

/** Endereço do site: o domínio da N3 ou, enquanto ele não existe, o que a Vercel informa no build. */
export function enderecoDoSite(dominio: string | null, env: Env = process.env): string | undefined {
  if (dominio) return dominio;
  const daVercel = env['VERCEL_ENV'] === 'production' ? env['VERCEL_PROJECT_PRODUCTION_URL'] : env['VERCEL_URL'];
  return daVercel && `https://${daVercel}`;
}

/**
 * Prévia: gera o site mesmo com bloqueante, sempre com noindex.
 * Produção na Vercel nunca é prévia, nem com N3_PREVIA ligada por engano.
 */
export const ehPrevia = (env: Env = process.env): boolean =>
  env.VERCEL_ENV !== 'production' && (env.N3_PREVIA === '1' || env.VERCEL_ENV === 'preview');
