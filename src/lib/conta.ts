import { faixas } from '../config/conta.ts';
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
  /** Opcionais: zero quer dizer que a pessoa não usou. */
  entrada: number;
  /** Por mês, como veio na proposta. O site não calcula juros. */
  parcela: number;
};

export type Resultado = {
  ano: number;
  mes: number;
  liquido: number;
  bruto: number;
  /** Sobra do mês menos a parcela. Negativo: sai do bolso. */
  depoisDaParcela: number;
  faltaPagar: number;
};

/** Sobra do aluguel antes do imposto de renda. Percentuais sobre o valor do imóvel, por ano. */
export function calcular(e: Entradas): Resultado {
  const recebido = e.aluguel * (12 - e.mesesVazio);
  const ano = recebido * (1 - e.taxa / 100) - e.condominio * e.mesesVazio - e.despesas;
  const mes = ano / 12;
  return {
    ano,
    mes,
    liquido: (ano / e.valor) * 100,
    bruto: ((e.aluguel * 12) / e.valor) * 100,
    depoisDaParcela: mes - e.parcela,
    faltaPagar: Math.max(0, e.valor - e.entrada),
  };
}

export type Saidas = Record<
  'mes' | 'mesRotulo' | 'ano' | 'liquido' | 'bruto' | 'parcela' | 'parcelaRotulo' | 'faltaPagar',
  string
>;

/** Os textos da tela. O servidor e o navegador usam os mesmos. */
export function textos(e: Entradas): Saidas {
  const r = calcular(e);
  return {
    mes: formatar(Math.abs(r.mes), 'moeda'),
    mesRotulo: `${r.mes < 0 ? 'faltam' : 'sobra'} por mês, em média, antes do imposto de renda`,
    ano: formatar(r.ano, 'moeda'),
    liquido: `${formatar(r.liquido, 'percentual')} ao ano`,
    bruto: `${formatar(r.bruto, 'percentual')} ao ano`,
    parcela: formatar(Math.abs(r.depoisDaParcela), 'moeda'),
    parcelaRotulo: r.depoisDaParcela < 0 ? 'Pagando a parcela, sai do seu bolso por mês' : 'Pagando a parcela, sobra por mês',
    faltaPagar: formatar(r.faltaPagar, 'moeda'),
  };
}

/** Texto que vai no WhatsApp. */
export function resumo(e: Entradas, link?: string): string {
  const t = textos(e);
  return [
    `Valor do imóvel: ${formatar(e.valor, 'moeda')}`,
    `Aluguel por mês: ${formatar(e.aluguel, 'moeda')}`,
    `Vazio por ano: ${formatar(e.mesesVazio, 'meses')}`,
    `Taxa da imobiliária: ${formatar(e.taxa, 'percentual')}`,
    `Condomínio nos meses vazios: ${formatar(e.condominio, 'moeda')}`,
    `IPTU e manutenção por ano: ${formatar(e.despesas, 'moeda')}`,
    `Resultado: ${t.mes} ${t.mesRotulo}`,
    `Por ano: ${t.ano} (${t.liquido} sobre o valor)`,
    ...(e.entrada ? [`Entrada: ${formatar(e.entrada, 'moeda')}. Falta pagar: ${t.faltaPagar}`] : []),
    ...(e.parcela ? [`Parcela por mês: ${formatar(e.parcela, 'moeda')}. ${t.parcelaRotulo}: ${t.parcela}`] : []),
    'Simulação minha, não é proposta da N3.',
    ...(link ? [`Abrir esta conta: ${link}`] : []),
  ].join('\n');
}

const nomes = Object.keys(faixas) as (keyof Entradas)[];

/** Todos os campos vão no endereço: se o exemplo mudar um dia, o link antigo continua mostrando a mesma conta. */
export function paraUrl(e: Entradas): string {
  const p = new URLSearchParams();
  for (const n of nomes) if (e[n] || (n !== 'entrada' && n !== 'parcela')) p.set(n, String(e[n]));
  return `?${p}`;
}

/** Lê o endereço. O que faltar vem da base; o que passar do limite é trazido para dentro dele. */
export function deUrl(busca: string, base: Entradas): Entradas {
  const p = new URLSearchParams(busca);
  const e = { ...base };
  for (const n of nomes) {
    const texto = p.get(n);
    const v = Number(texto);
    if (!texto?.trim() || !Number.isFinite(v)) continue;
    const { min, max, passo } = faixas[n];
    e[n] = Math.min(max, Math.max(min, min + Math.round((v - min) / passo) * passo));
  }
  e.entrada = Math.min(e.entrada, e.valor);
  return e;
}
