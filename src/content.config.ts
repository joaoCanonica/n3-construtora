import { defineCollection, reference } from 'astro:content';
import { empreendimentos as dados } from './config/empreendimentos.ts';
import { empreendimento, unidade } from './config/esquema.ts';
import { unidades as dadosUnidades } from './config/unidades.ts';
import { conferirUnidades } from './lib/espelho.ts';

// Os dados moram em src/config: um só lugar para conferir o que está confirmado.
const empreendimentos = defineCollection({
  loader: () => dados.map((e) => ({ ...e })),
  schema: empreendimento,
});

const unidades = defineCollection({
  loader: () => {
    const erros = conferirUnidades(dadosUnidades, dados);
    if (erros.length) throw new Error(`src/config/unidades.ts:\n${erros.join('\n')}`);
    return dadosUnidades.map((u) => ({ ...u, id: `${u.empreendimento}-${u.codigo}` }));
  },
  schema: unidade.extend({ empreendimento: reference('empreendimentos') }),
});

export const collections = { empreendimentos, unidades };
