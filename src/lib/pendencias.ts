import type { Status } from '../config/campo.ts';
import { problemaDaMidia, type ItemMidia } from './manifesto.ts';

export type Pendencia = { onde: string; s: Exclude<Status, 'confirmado'>; motivo: string };

const ehCampo = (o: object): o is { v: unknown; s: Status; fonte: string } =>
  'v' in o && 's' in o && 'fonte' in o;

/** Percorre qualquer objeto de config e devolve todo campo que não está confirmado. */
export function pendenciasDe(valor: unknown, onde: string): Pendencia[] {
  if (typeof valor !== 'object' || valor === null) return [];
  if (ehCampo(valor)) {
    return valor.s === 'confirmado' ? [] : [{ onde, s: valor.s, motivo: valor.fonte }];
  }
  return Object.entries(valor).flatMap(([chave, filho]) => pendenciasDe(filho, `${onde}.${chave}`));
}

export const temBloqueante = (valor: unknown): boolean => pendenciasDe(valor, '').some((p) => p.s === 'bloqueante');

export const pendenciasDeMidia = (itens: ItemMidia[]): Pendencia[] =>
  itens.flatMap((i) => {
    const motivo = problemaDaMidia(i);
    return motivo ? [{ onde: i.arquivo, s: 'bloqueante' as const, motivo }] : [];
  });

export function reunir(fontes: {
  empresa: unknown;
  empreendimentos: { id: string }[];
  midia: ItemMidia[];
}): Pendencia[] {
  return [
    ...pendenciasDe(fontes.empresa, 'empresa'),
    ...fontes.empreendimentos.flatMap((e) => pendenciasDe(e, e.id)),
    ...pendenciasDeMidia(fontes.midia),
  ].sort((a, b) => Number(b.s === 'bloqueante') - Number(a.s === 'bloqueante'));
}
