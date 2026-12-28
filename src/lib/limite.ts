/**
 * Limite de envios por chave. A contagem fica na memória do servidor: na Vercel cada instância tem a sua.
 * Segura o abuso comum. A regra que vale para todas as instâncias é a do Firewall da Vercel (ver README).
 */
export function criarLimite({ max, janelaMs }: { max: number; janelaMs: number }) {
  const envios = new Map<string, number[]>();
  return (chave: string, agora = Date.now()): boolean => {
    for (const [k, datas] of envios) if ((datas.at(-1) ?? 0) <= agora - janelaMs) envios.delete(k);
    const recentes = (envios.get(chave) ?? []).filter((d) => d > agora - janelaMs);
    if (recentes.length >= max) return false;
    envios.set(chave, [...recentes, agora]);
    return true;
  };
}
