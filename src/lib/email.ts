import { CONSENTIMENTO, resumoDoCadastro, type Cadastro } from './cadastro.ts';

type Opcoes = {
  chave: string | undefined;
  para: string;
  /** O padrão da Resend só entrega para o e-mail dono da conta. Serve até existir domínio. */
  remetente?: string | undefined;
  quando?: Date;
  buscar?: typeof fetch;
};

/** Devolve se a Resend aceitou. Nunca lança: o cadastro também segue pelo WhatsApp. */
export async function enviarCadastro(c: Cadastro, o: Opcoes): Promise<boolean> {
  if (!o.chave) {
    console.error('Cadastro de corretor sem e-mail: falta RESEND_API_KEY');
    return false;
  }
  const quando = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
  try {
    const r = await (o.buscar ?? fetch)('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${o.chave}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: o.remetente || 'Site da N3 <onboarding@resend.dev>',
        to: [o.para],
        subject: `Cadastro de corretor: ${c.nome}`,
        text: `${resumoDoCadastro(c)}\n\nEnviado pelo site em ${quando.format(o.quando ?? new Date())}.\nAutorização marcada: "${CONSENTIMENTO}"`,
      }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!r.ok) console.error(`Cadastro de corretor sem e-mail: a Resend respondeu ${r.status}`);
    return r.ok;
  } catch (erro) {
    console.error(`Cadastro de corretor sem e-mail: ${erro instanceof Error ? erro.name : 'erro'}`);
    return false;
  }
}
