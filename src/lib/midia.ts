import bruto from '../../media.manifest.json';
import { manifestoMidia, problemaDaMidia, type ItemMidia } from './manifesto.ts';

export const manifesto = manifestoMidia.parse(bruto);

export const AVISO_RENDER = 'Imagem ilustrativa';
export const AVISO_3D = 'Modelo 3D ilustrativo, feito a partir da planta publicada pela N3';

/** Dados de um arquivo. Quebra se ele não estiver no manifesto ou não puder ser publicado. */
export function midia(arquivo: string): ItemMidia {
  const item = manifesto.find((i) => i.arquivo === arquivo);
  if (!item) throw new Error(`${arquivo} não está em media.manifest.json. Rode pnpm midia`);
  const problema = problemaDaMidia(item);
  if (problema) throw new Error(`${arquivo}: ${problema}`);
  return item;
}
