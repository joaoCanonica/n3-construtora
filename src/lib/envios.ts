import { criarLimite } from './limite.ts';

/** Cinco cadastros por acesso a cada dez minutos. */
export const envioLiberado = criarLimite({ max: 5, janelaMs: 10 * 60_000 });
