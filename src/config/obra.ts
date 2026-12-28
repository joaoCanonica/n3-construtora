import { type Campo, confirmado } from './campo.ts';

export type Etapa = { feita: boolean; texto: string };

const post = (codigo: string) => `Instagram da N3, publicação ${codigo}`;
const TOUR = post('DgirIVhzdRZ');

/** Etapas do Casablanca, na ordem da obra. Sem percentual: a N3 não publica um. */
export const etapas: { nome: string; estado: Campo<Etapa> }[] = [
  { nome: 'Fundação', estado: confirmado({ feita: true, texto: 'Concluída' }, post('DJnCySFSIUd')) },
  { nome: 'Estrutura', estado: confirmado({ feita: true, texto: 'Concluída, com a última laje' }, post('DQUtq2ajqQe')) },
  { nome: 'Reboco', estado: confirmado({ feita: true, texto: 'Concluído' }, TOUR) },
  { nome: 'Água, gás e energia', estado: confirmado({ feita: true, texto: 'Instalados e testados' }, TOUR) },
  { nome: 'Porcelanato e gesso', estado: confirmado({ feita: true, texto: 'Colocados' }, post('Dfp9oJaz2gG')) },
  {
    nome: 'Janelas',
    estado: confirmado({ feita: false, texto: 'A instalar, na última informação, de novembro de 2026' }, post('Dfp9oJaz2gG')),
  },
  { nome: 'Chaves', estado: confirmado({ feita: false, texto: 'Previstas para setembro de 2027' }, post('Dfp9oJaz2gG')) },
];
