export type Hora = 'manha' | 'dia' | 'tarde' | 'noite' | 'papel' | 'ouro';
export type Formato = 'moeda' | 'meses' | 'percentual';

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

export function formatar(valor: number, formato: Formato): string {
  switch (formato) {
    case 'moeda':
      return moeda.format(valor);
    case 'meses':
      return `${numero.format(valor)} ${valor >= 2 ? 'meses' : 'mês'}`;
    case 'percentual':
      return `${numero.format(valor)}%`;
  }
}

/** "2025-04-28" vira "28 de abril de 2025"; "2025-06" vira "junho de 2025". */
export function dataPorExtenso(data: string): string {
  const [ano = '', mes = '', dia] = data.split('-');
  return new Intl.DateTimeFormat('pt-BR', {
    ...(dia && { day: 'numeric' }),
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${ano}-${mes}-${dia ?? '01'}T00:00:00Z`));
}

/** "2025-04-28" vira "04/25". */
export const dataCurta = (data: string): string => `${data.slice(5, 7)}/${data.slice(2, 4)}`;
