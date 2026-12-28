import { aviso, type Campo, confirmado } from './campo.ts';
import type { Fonte } from './perguntas.ts';

const IBGE: Fonte = { nome: 'IBGE Cidades, Censo 2022', url: 'https://cidades.ibge.gov.br/brasil/sc/tijucas/panorama' };
const ESTIMATIVA: Fonte = {
  nome: 'IBGE, população estimada em 1º de julho de 2025',
  url: 'https://cidades.ibge.gov.br/brasil/sc/tijucas/pesquisa/33/29171?tipo=ranking',
};
const RAZAO: Fonte = {
  nome: 'Jornal Razão, com dados do Censo 2010 do IBGE',
  url: 'https://jornalrazao.com/politica/populacao-tijucas-dobra-prefeito-investimentos-saude-ubs-areias/',
};

export type Populacao = { ano: number; pessoas: number; oque: string; fonte: Fonte };
export type Ensino = { nome: string; texto: string; fontes: Fonte[] };
export type Distancia = { destino: string; km: number; fonte: Fonte };

export const cidade = {
  populacao: [
    confirmado<Populacao>({ ano: 2010, pessoas: 30_960, oque: 'Censo', fonte: RAZAO }, 'Censo 2010, IBGE'),
    confirmado<Populacao>({ ano: 2022, pessoas: 51_592, oque: 'Censo', fonte: IBGE }, 'Censo 2022, IBGE'),
    confirmado<Populacao>({ ano: 2025, pessoas: 58_695, oque: 'Estimativa', fonte: ESTIMATIVA }, 'Estimativa 2025, IBGE'),
  ],
  ensino: [
    confirmado<Ensino>(
      {
        nome: 'Univali',
        texto: 'Tem câmpus em Tijucas, no Universitário, o mesmo bairro do Casablanca. Direito é um dos cursos dados ali.',
        fontes: [
          {
            nome: 'Univali, curso de Direito em Tijucas',
            url: 'https://www.univali.br/graduacao/direito-tijucas/',
          },
        ],
      },
      'Projeto pedagógico do curso de Direito (Tijucas), site da Univali',
    ),
    confirmado<Ensino>(
      {
        nome: 'IFSC',
        texto:
          'O câmpus de Tijucas está em implantação. Em janeiro de 2026, o instituto anunciou a empresa que vai fazer os projetos e a construção.',
        fontes: [
          {
            nome: 'Portal do IFSC, 29 de janeiro de 2026',
            url: 'https://www.ifsc.edu.br/web/noticias/w/fsc-ja-esta-presente-em-tijucas-com-oferta-de-cursos-e-projetos-do-campus',
          },
        ],
      },
      'Portal do IFSC, 29/01/2026',
    ),
  ],
  cursosNovos: aviso<string>(null, 'A N3 fala em quatro cursos novos da Univali em 2027. Confirmar com a universidade'),
  /** A N3 publicou 14, 16 e 18 km para a mesma região. Medir no mapa, do prédio até o destino, e pôr a data. */
  distancias: aviso<Distancia[]>(null, 'Medir no Google Maps, porta a porta, a partir do Casablanca: Meia Praia, Itapema, Balneário Camboriú e Florianópolis'),
} satisfies Record<string, Campo<unknown> | Campo<unknown>[]>;
