export type Status = 'confirmado' | 'aviso' | 'bloqueante';

/** Todo dado do site: valor, status e de onde veio. */
export type Campo<T> = { v: T | null; s: Status; fonte: string };

export const confirmado = <T>(v: T, fonte: string): Campo<T> => ({ v, s: 'confirmado', fonte });
export const aviso = <T>(v: T | null, fonte: string): Campo<T> => ({ v, s: 'aviso', fonte });
export const bloqueante = <T>(v: T | null, fonte: string): Campo<T> => ({ v, s: 'bloqueante', fonte });

/** O valor, só se estiver confirmado. Página nunca lê `.v` direto. */
export const publico = <T>(campo: Campo<T> | undefined): T | null =>
  campo?.s === 'confirmado' ? campo.v : null;
