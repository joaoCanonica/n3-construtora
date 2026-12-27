import type { z } from 'astro/zod';
import type { unidade } from './esquema.ts';

/** Vazia até a N3 mandar o quadro de áreas e a tabela. Não preencher com exemplo. */
export const unidades: (z.input<typeof unidade> & { empreendimento: string })[] = [];
