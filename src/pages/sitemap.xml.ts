import type { APIRoute } from 'astro';
import { ehPrevia } from '../lib/ambiente.ts';
import { rotasPublicas } from '../lib/paginas.ts';

/** Na prévia sai vazio: ela não pode ser encontrada no Google. */
export const GET: APIRoute = ({ site }) => {
  const urls = site && !ehPrevia() ? rotasPublicas.map((r) => `<url><loc>${new URL(r, site).href}</loc></url>`) : [];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>\n`,
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  );
};
