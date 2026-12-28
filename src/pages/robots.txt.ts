import type { APIRoute } from 'astro';
import { ehPrevia } from '../lib/ambiente.ts';

/** A prévia também é liberada: o robô precisa abrir a página para ler o noindex. */
export const GET: APIRoute = ({ site }) => {
  const mapa = site && !ehPrevia() ? `\nSitemap: ${new URL('/sitemap.xml', site).href}\n` : '';
  return new Response(`User-agent: *\nAllow: /\n${mapa}`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
