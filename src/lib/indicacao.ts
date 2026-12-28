// Indicação do corretor: chega em ?c=nome, fica só na aba e entra na mensagem do WhatsApp. Sem dependência: vai em toda página.
export const PARAMETRO = 'c';
const CHAVE = 'n3-indicacao';

/** Só letras, espaço, ponto, hífen e apóstrofo. O texto vem do endereço, então qualquer pessoa pode escrever ali. */
export function limparNome(bruto: string | null | undefined): string | null {
  const nome = (bruto ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  return nome.length >= 2 && nome.length <= 60 && /^\p{L}[\p{L}\p{M}.'’ -]*$/u.test(nome) ? nome : null;
}

export const linkDoCorretor = (origem: string, nome: string): string =>
  `${origem}/casablanca?${new URLSearchParams({ [PARAMETRO]: nome })}`;

/** Põe "Indicado por" no fim da mensagem. Chamar duas vezes não repete. */
export function comIndicacao(href: string, nome: string): string {
  const url = new URL(href);
  const texto = url.searchParams.get('text') ?? '';
  const frase = `Indicado por: ${nome}.`;
  if (url.hostname !== 'wa.me' || texto.endsWith(frase)) return href;
  return `${url.origin}${url.pathname}?text=${encodeURIComponent(`${texto}\n\n${frase}`)}`;
}

/** Guarda a indicação da visita e completa os links no clique, porque o simulador reescreve o dele. */
export function acompanharIndicacao(): void {
  let nome = limparNome(new URLSearchParams(location.search).get(PARAMETRO));
  try {
    if (nome) sessionStorage.setItem(CHAVE, nome);
    else nome = limparNome(sessionStorage.getItem(CHAVE));
  } catch {
    // Navegador com armazenamento bloqueado: a indicação vale só nesta página.
  }
  if (!nome) return;
  const indicado = nome;
  const completar = (e: Event) => {
    const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="https://wa.me/"]') : null;
    if (a) a.href = comIndicacao(a.href, indicado);
  };
  for (const tipo of ['click', 'auxclick', 'contextmenu']) document.addEventListener(tipo, completar, true);
}
