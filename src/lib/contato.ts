import { publico } from '../config/campo.ts';
import { empresa } from '../config/empresa.ts';

export type Contexto =
  | { tipo: 'geral' }
  | { tipo: 'empreendimento'; nome: string }
  | { tipo: 'unidade'; empreendimento: string; codigo: string }
  | { tipo: 'conta'; resumo: string }
  | { tipo: 'corretor' }
  | { tipo: 'cadastro'; resumo: string };

export function mensagem(c: Contexto): string {
  switch (c.tipo) {
    case 'geral':
      return 'Olá! Vim pelo site da N3 e quero conversar.';
    case 'empreendimento':
      return `Olá! Vim pelo site da N3 e quero conhecer o ${c.nome}.`;
    case 'unidade':
      return `Olá! Vim pelo site da N3 e quero saber da unidade ${c.codigo} do ${c.empreendimento}.`;
    case 'conta':
      return `Olá! Fiz esta conta no site da N3:\n\n${c.resumo}\n\nQuero conversar sobre ela.`;
    case 'corretor':
      return 'Olá! Sou corretor(a) e quero o material dos empreendimentos da N3.';
    case 'cadastro':
      return `Olá! Sou corretor(a) e fiz meu cadastro no site da N3.\n\n${c.resumo}`;
  }
}

/** Único lugar do site que monta link de WhatsApp. */
export function linkWhatsApp(contexto: Contexto = { tipo: 'geral' }): string {
  const telefone = publico(empresa.whatsapp);
  if (!telefone) throw new Error('WhatsApp comercial precisa estar confirmado em src/config/empresa.ts');
  return `https://wa.me/${telefone.e164}?text=${encodeURIComponent(mensagem(contexto))}`;
}
