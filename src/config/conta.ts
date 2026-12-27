import type { Entradas } from '../lib/conta.ts';
import { confirmado } from './campo.ts';

/** Exemplo que já vem preenchido. Não é preço nem oferta da N3, e a página diz isso. */
export const exemplo: Entradas = {
  valor: 270_000,
  aluguel: 1_900,
  mesesVazio: 1,
  taxa: 10,
  condominio: 300,
  despesas: 1_200,
};

export const referenciaAluguel = confirmado(
  'Em dezembro de 2026 havia anúncios de 1 quarto em Tijucas de R$\u00a01.500 a R$\u00a02.500.',
  'Anúncios no ZAP, na Masterson e na Tyuco, lidos em dezembro de 2026',
);
