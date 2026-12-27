import tokens from '../styles/tokens.css?raw';
import type { Hora } from './formato.ts';

/** Lê a cor direto dos tokens: a meta theme-color não aceita variável CSS. */
export function corDoTopo(hora: Hora): string {
  const cor = new RegExp(`--${hora}:\\s*(#[0-9a-f]{6})`, 'i').exec(tokens)?.[1];
  if (!cor) throw new Error(`Cor --${hora} não está em tokens.css`);
  return cor;
}
