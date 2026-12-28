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

type Fontes = { empreendimentos: { id: string }[]; midia: ItemMidia[] } & Record<string, unknown>;

/** Bloqueantes primeiro. Todo grupo de config entra por src/config/dados.ts. */
export function reunir({ empreendimentos, midia, ...grupos }: Fontes): Pendencia[] {
  return [
    ...Object.entries(grupos).flatMap(([nome, grupo]) => pendenciasDe(grupo, nome)),
    ...empreendimentos.flatMap((e) => pendenciasDe(e, e.id)),
    ...pendenciasDeMidia(midia),
  ].sort((a, b) => Number(b.s === 'bloqueante') - Number(a.s === 'bloqueante'));
}
