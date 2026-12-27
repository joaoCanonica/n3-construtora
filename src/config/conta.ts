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
  entrada: 0,
  parcela: 0,
};

/** Limites de cada campo. O endereço compartilhado também passa por eles. */
export const faixas: Record<keyof Entradas, { min: number; max: number; passo: number }> = {
  valor: { min: 180_000, max: 450_000, passo: 5_000 },
  aluguel: { min: 1_000, max: 3_500, passo: 50 },
  mesesVazio: { min: 0, max: 6, passo: 0.5 },
  taxa: { min: 0, max: 20, passo: 1 },
  condominio: { min: 0, max: 800, passo: 10 },
  despesas: { min: 0, max: 5_000, passo: 100 },
  entrada: { min: 0, max: 450_000, passo: 5_000 },
  parcela: { min: 0, max: 5_000, passo: 50 },
};

/** Para atualizar: abrir as fontes, trocar os valores e a data. */
export const referenciaAluguel = confirmado(
  {
    de: 1_500,
    ate: 2_500,
    lidaEm: '2026-12',
    fontes: [
      { nome: 'ZAP Imóveis', url: 'https://www.zapimoveis.com.br/aluguel/imoveis/sc+tijucas/' },
      { nome: 'Masterson Imóveis', url: 'https://www.mastersonimoveis.com.br/imoveis/para-alugar' },
    ],
  },
  'Anúncios no ZAP, na Masterson e na Tyuco, lidos em dezembro de 2026 (docs/N3_INVESTIGACAO_CLIENTE.md)',
);
