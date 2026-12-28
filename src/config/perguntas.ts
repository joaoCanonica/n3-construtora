import { bloqueante, type Campo, confirmado } from './campo.ts';

export type Fonte = { nome: string; url: string };
export type Pergunta = {
  pergunta: string;
  /** Explicação que vale para qualquer prédio. */
  explica: string[];
  /** A resposta do Casablanca. Sem fonte é bloqueante: a página não publica. */
  casablanca: Campo<string>;
  fontes: Fonte[];
};

const LEI_INCORPORACAO: Fonte = {
  nome: 'Lei 4.591/64, artigos 31-A, 31-B e 32',
  url: 'https://www.planalto.gov.br/ccivil_03/leis/l4591.htm',
};
const codigoCivil = (artigo: string): Fonte => ({
  nome: `Código Civil, ${artigo}`,
  url: 'https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm',
});
const instagram = (codigo: string, nome: string): Fonte => ({ nome, url: `https://www.instagram.com/p/${codigo}/` });

/** O número do registro mora em empreendimentos.ts: a página lê de lá. */
export const registro: Omit<Pergunta, 'casablanca'> = {
  pergunta: 'O que é registro de incorporação?',
  explica: [
    'É o registro do prédio no cartório de imóveis antes da venda. Entram nele o terreno, o projeto e o memorial descritivo.',
    'Pela lei, a unidade na planta só pode ser vendida depois disso, e o número tem que aparecer no anúncio. Com o número na mão, peça a certidão no cartório e confira.',
  ],
  fontes: [LEI_INCORPORACAO],
};

export const perguntas = {
  afetacao: {
    pergunta: 'Tem patrimônio de afetação?',
    explica: [
      'É a separação do terreno e do dinheiro da obra do resto dos bens da construtora. Se a empresa tiver dívida em outro lugar, ela não alcança o que é do seu prédio.',
      'A lei deixa a escolha com quem incorpora. Quando existe, está averbada no registro de imóveis e aparece na certidão.',
    ],
    casablanca: bloqueante<string>(null, 'A N3 precisa dizer se o Casablanca tem patrimônio de afetação averbado'),
    fontes: [LEI_INCORPORACAO],
  },
  vaga: {
    pergunta: 'A vaga tem matrícula?',
    explica: [
      'Vaga com matrícula própria é um imóvel separado, com registro só dela. Sem matrícula própria, ela acompanha o apartamento ou é de uso comum.',
      'Nos dois casos, vender ou alugar a vaga para quem é de fora do condomínio só com autorização na convenção.',
    ],
    casablanca: bloqueante<string>(null, 'O tour diz que as vagas são cobertas. A matrícula depende do memorial na mão'),
    fontes: [codigoCivil('artigo 1.331, § 1º')],
  },
  temporada: {
    pergunta: 'Posso alugar por temporada?',
    explica: [
      'Depende da convenção do condomínio. Leia antes de comprar se a sua conta conta com isso.',
      'Em maio de 2026, o STJ decidiu por maioria que, em prédio só residencial, a curta temporada precisa de autorização na convenção. O assunto voltou a julgamento, no Tema 1.443, para virar regra para todos os casos. Em dezembro de 2026 ainda não havia decisão final.',
    ],
    casablanca: bloqueante<string>(null, 'A N3 precisa dizer o que a minuta da convenção prevê para temporada'),
    fontes: [
      {
        nome: 'STJ, 17 de setembro de 2026',
        url: 'https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/17092026-Airbnb-afetacao-de-repetitivo-sobre-locacao-de-curta-temporada-em-condominios-suspende-processos-em-todo-o-pais.aspx',
      },
      {
        nome: 'Conjur, 25 de dezembro de 2026',
        url: 'https://conjur.com.br/2026-dez-25/locacao-por-curta-temporada-em-condominio-residencial-precedente-da-2a-secao-e-o-tema-1-443-do-stj/',
      },
    ],
  },
  instalado: {
    pergunta: 'O que vem instalado?',
    explica: [
      'Quem responde é o memorial descritivo, item por item. Peça antes de assinar. Móvel e decoração em imagem ilustrativa não fazem parte da entrega, a não ser que o memorial diga.',
    ],
    casablanca: confirmado(
      'Nas visitas gravadas, a N3 mostrou porcelanato, gesso, pedra na janela e no box, massa acrílica no banheiro e infraestrutura para ar-condicionado.',
      'Instagram da N3, publicações DgirIVhzdRZ e Dfp9oJaz2gG',
    ),
    fontes: [
      instagram('DgirIVhzdRZ', 'Visita da N3, 4 de dezembro de 2026'),
      instagram('Dfp9oJaz2gG', 'Vídeo da N3, novembro de 2026'),
    ],
  },
  conserto: {
    pergunta: 'Quem conserta depois da entrega?',
    explica: [
      'Por lei, quem constrói responde por cinco anos pela solidez e pela segurança do prédio. Esse prazo não pode ser reduzido em contrato.',
      'Torneira, porta, pintura e o que mais tiver prazo próprio ficam no manual do proprietário. Peça o manual junto com as chaves.',
    ],
    casablanca: bloqueante<string>(null, 'A N3 precisa informar o canal de assistência e os prazos de garantia por item'),
    fontes: [codigoCivil('artigo 618')],
  },
} satisfies Record<string, Pergunta>;
