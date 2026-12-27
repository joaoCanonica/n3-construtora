type Env = Record<string, string | undefined>;

/**
 * Prévia: gera o site mesmo com bloqueante, sempre com noindex.
 * Produção na Vercel nunca é prévia, nem com N3_PREVIA ligada por engano.
 */
export const ehPrevia = (env: Env = process.env): boolean =>
  env.VERCEL_ENV !== 'production' && (env.N3_PREVIA === '1' || env.VERCEL_ENV === 'preview');
