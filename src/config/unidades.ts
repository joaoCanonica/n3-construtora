import type { z } from 'astro/zod';
import type { unidade } from './esquema.ts';

/**
 * Vazia até a N3 mandar o quadro de áreas e a tabela. Não preencher com exemplo.
 * janelaId: ver JANELAS em fachadas.ts. sol: 'manha', 'tarde' ou 'manha-e-tarde', só se a N3 informar.
 */
export const unidades: (z.input<typeof unidade> & { empreendimento: string })[] = [];
