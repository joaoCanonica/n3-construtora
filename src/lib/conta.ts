import { formatar } from './formato.ts';

export type Entradas = {
  valor: number;
  aluguel: number;
  mesesVazio: number;
  /** Em %, sobre o aluguel recebido. */
  taxa: number;
  /** Por mês, pago pelo dono só enquanto o imóvel está vazio. */
  condominio: number;
  /** IPTU e manutenção, por ano. */
  despesas: number;
};

export type Resultado = { ano: number; mes: number; liquido: number; bruto: number };

/** Sobra do aluguel antes do imposto de renda. Percentuais sobre o valor do imóvel, por ano. */
export function calcular(e: Entradas): Resultado {
  const recebido = e.aluguel * (12 - e.mesesVazio);
  const ano = recebido * (1 - e.taxa / 100) - e.condominio * e.mesesVazio - e.despesas;
  return { ano, mes: ano / 12, liquido: (ano / e.valor) * 100, bruto: ((e.aluguel * 12) / e.valor) * 100 };
}

/** Texto que vai no WhatsApp. */
export function resumo(e: Entradas): string {
  const r = calcular(e);
  return [
    `Valor do imóvel: ${formatar(e.valor, 'moeda')}`,
    `Aluguel por mês: ${formatar(e.aluguel, 'moeda')}`,
    `Vazio por ano: ${formatar(e.mesesVazio, 'meses')}`,
    `Taxa da imobiliária: ${formatar(e.taxa, 'percentual')}`,
    `Condomínio nos meses vazios: ${formatar(e.condominio, 'moeda')}`,
    `IPTU e manutenção por ano: ${formatar(e.despesas, 'moeda')}`,
    `Sobra por mês, em média: ${formatar(r.mes, 'moeda')}`,
    `Sobra por ano: ${formatar(r.ano, 'moeda')} (${formatar(r.liquido, 'percentual')} do valor)`,
    'Simulação minha, sem imposto de renda.',
  ].join('\n');
}
