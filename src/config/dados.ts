import { cidade } from './cidade.ts';
import { empreendimentos } from './empreendimentos.ts';
import { empresa } from './empresa.ts';
import { historia, porTrasDaParede } from './home.ts';
import { memorial } from './kit.ts';
import { etapas } from './obra.ts';
import { perguntas } from './perguntas.ts';
import { privacidade } from './privacidade.ts';

/** Tudo o que a trava do build e a faixa de pendências conferem. Config nova entra aqui. */
export const dados = { empresa, empreendimentos, perguntas, cidade, etapas, historia, porTrasDaParede, memorial, privacidade };
