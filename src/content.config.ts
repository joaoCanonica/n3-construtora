import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { empreendimentos as dados } from './config/empreendimentos.ts';
import { empreendimento, marco, unidade } from './config/esquema.ts';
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

// Um arquivo por marco, na pasta do prédio. Publicar um marco novo é criar um arquivo.
const diario = defineCollection({
  loader: glob({ base: './src/config/diario', pattern: '*/*.md' }),
  schema: marco,
});

export const collections = { empreendimentos, unidades, diario };
