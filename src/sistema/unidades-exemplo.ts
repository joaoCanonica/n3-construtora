import { fachadas } from '../config/fachadas.ts';
import type { Unidade } from '../lib/espelho.ts';

/** INVENTADAS, só para ver o espelho em /_sistema e nos testes. Nenhuma página do site importa este arquivo. */
const janelas = fachadas['casablanca']!.janelas;
const situacoes = ['disponivel', 'vendida', 'disponivel', 'reservada', 'vendida'] as const;

export const unidadesExemplo: Unidade[] = Array.from({ length: 26 }, (_, i) => {
  const daFrente = i < 18;
  const andar = daFrente ? 4 - Math.floor(i / 6) : 4 - Math.floor((i - 18) / 3);
  const final = daFrente ? (i % 6) + 1 : ((i - 18) % 3) + 7;
  return {
    codigo: `X${andar}0${final}`,
    final,
    andar,
    area: [31.5, 32.79, 34.2, 38][i % 4]!,
    plantaId: 'loft',
    janelaId: daFrente ? janelas[i]!.id : null,
    sol: null,
    situacao: situacoes[i % 5]!,
    fonte: 'Exemplo inventado',
  };
});
