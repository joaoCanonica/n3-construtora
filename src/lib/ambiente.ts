import { publico } from '../config/campo.ts';
import { dados } from '../config/dados.ts';
import { empresa } from '../config/empresa.ts';
import { temBloqueante } from './pendencias.ts';

type Env = Record<string, string | undefined>;

/** Endereço do site: o domínio da N3 ou, enquanto ele não existe, o que a Vercel informa no build. */
export function enderecoDoSite(dominio: string | null, env: Env = process.env): string | undefined {
  if (dominio) return dominio;
  const daVercel = env['VERCEL_ENV'] === 'production' ? env['VERCEL_PROJECT_PRODUCTION_URL'] : env['VERCEL_URL'];
  return daVercel && `https://${daVercel}`;
}

type Situacao = { dominio: string | null; bloqueado: boolean };
const situacaoAtual = (): Situacao => ({ dominio: publico(empresa.dominio), bloqueado: temBloqueante(dados) });

/**
 * Prévia: gera o site mesmo com bloqueante, sempre com noindex.
 * Na produção da Vercel, só enquanto falta resposta da N3 e o site não tem domínio próprio.
 * Com domínio, bloqueante para o build. Sem bloqueante, o site sai completo e aberto ao Google.
 */
export function ehPrevia(env: Env = process.env, { dominio, bloqueado } = situacaoAtual()): boolean {
  if (env['VERCEL_ENV'] === 'production') return bloqueado && !dominio;
  return env['N3_PREVIA'] === '1' || env['VERCEL_ENV'] === 'preview';
}
