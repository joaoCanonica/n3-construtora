import { publico } from '../config/campo.ts';
import { empreendimentos } from '../config/empreendimentos.ts';
import { empresa } from '../config/empresa.ts';
import { dataPorExtenso, type Hora } from './formato.ts';
import { temBloqueante } from './pendencias.ts';

export type Pagina = {
  /** Nome curto, para a trilha. */
  nome: string;
  titulo: string;
  descricao: string;
  /** Cor da primeira seção, do topo e do cartão. */
  hora: Hora;
  /** Texto do cartão que aparece quando alguém compartilha o link. */
  cartao: string;
  fachada: string;
  semIndice?: boolean;
};

const predio = (id: string) => {
  const e = empreendimentos.find((x) => x.id === id);
  if (!e) throw new Error(`${id} não está em src/config/empreendimentos.ts`);
  return e;
};
const c = predio('casablanca');
const cartier = predio('cartier');
const cidade = publico(c.cidade);
const previsao = publico(c.previsaoEntrega);
const emObra = publico(c.situacao) === 'em-obra' ? 'em obra' : null;
const entrega = previsao && `com entrega prevista para ${dataPorExtenso(previsao)}`;
const [unidades, min, max] = [publico(c.unidades), publico(c.areaMin), publico(c.areaMax)];
const lofts = unidades && min && max ? `${unidades} lofts de ${min} a ${max} m²` : null;
const frase = (...partes: (string | null | undefined | false)[]) => partes.filter(Boolean).join(', ');

const DIA = 'src/assets/casablanca/perspectiva.webp';
const NOITE = 'src/assets/casablanca/fachada-noite.webp';

/** Título, descrição e cartão de cada página. Número vem do config: mudou lá, muda aqui. */
export const paginas = {
  '/': {
    nome: 'Início',
    titulo: `Loft em ${cidade}, direto da construtora`,
    descricao: `A N3 constrói lofts e apartamentos de 1 quarto em ${cidade}, Santa Catarina. Passe um dia dentro do ${frase(c.nome, emObra, entrega)}.`,
    hora: 'manha',
    cartao: 'Um loft em escala real. Um dia dentro dele.',
    fachada: DIA,
  },
  '/casablanca': {
    nome: c.nome,
    titulo: `Casablanca: apartamento de 1 quarto em ${cidade}`,
    descricao: `${frase(`${c.nome}, no bairro ${publico(c.bairro)}`, lofts, emObra, entrega)}. Planta com medidas, imagens e ficha técnica.`,
    hora: 'manha',
    cartao: c.nome,
    fachada: DIA,
  },
  '/cartier': {
    nome: cartier.nome,
    titulo: `${cartier.nome}, ${publico(cartier.cidade)}`,
    descricao: `${cartier.nome}, da N3 Construtora, no bairro ${publico(cartier.bairro)}, em ${publico(cartier.cidade)}.`,
    hora: 'manha',
    cartao: cartier.nome,
    fachada: 'src/assets/cartier/fachada-lateral.webp',
    semIndice: temBloqueante(cartier),
  },
  '/obra': {
    nome: 'A obra',
    titulo: 'Diário da obra do Casablanca',
    descricao: `O que já foi feito no ${c.nome}, em ${cidade}, com data, imagem e o post original da N3.${previsao ? ` Entrega prevista para ${dataPorExtenso(previsao)}.` : ''}`,
    hora: 'noite',
    cartao: 'A obra do Casablanca, com data e imagem.',
    fachada: NOITE,
  },
  '/faca-a-conta': {
    nome: 'Fazer a conta',
    titulo: `Investir em ${cidade}: a conta do aluguel`,
    descricao: `Pensa em investir em um loft em ${cidade}? Simule quanto sobra do aluguel depois da taxa da imobiliária, dos meses vazios, do condomínio e do IPTU.`,
    hora: 'papel',
    cartao: 'Faça a conta do aluguel com os seus números.',
    fachada: DIA,
  },
  '/antes-de-comprar': {
    nome: 'Antes de comprar',
    titulo: 'O que perguntar antes de comprar',
    descricao:
      'Registro de incorporação, patrimônio de afetação, matrícula da vaga, aluguel por temporada e garantia: o que perguntar antes de comprar um loft na planta.',
    hora: 'papel',
    cartao: 'O que perguntar antes de comprar na planta.',
    fachada: DIA,
  },
  '/a-n3': {
    nome: 'A N3',
    titulo: `Construtora em ${cidade}: quem é a N3`,
    descricao: `Construtora de Fabrício e Luciane, construindo desde ${publico(empresa.construindoDesde)}. Começou em Blumenau e hoje faz lofts e apartamentos de 1 quarto em ${cidade}.`,
    hora: 'manha',
    // Sem número: a fonte do cartão sai com algarismo antigo.
    cartao: `A construtora de lofts em ${cidade}.`,
    fachada: DIA,
  },
  '/tijucas': {
    nome: 'Tijucas',
    titulo: 'Tijucas, SC: população, Univali e IFSC',
    descricao:
      'Tijucas, em Santa Catarina: a população nos Censos de 2010 e 2022, a estimativa do IBGE para 2025, a Univali e o câmpus do IFSC. Cada dado com a fonte.',
    hora: 'manha',
    cartao: 'Tijucas, com número e fonte.',
    fachada: DIA,
  },
  '/corretores': {
    nome: 'Corretores',
    titulo: `Corretor de imóveis em ${cidade}: material do Casablanca`,
    descricao: `Material do ${c.nome} para corretores: planta, imagens com aviso, situação da obra e um link com o seu nome.`,
    hora: 'ouro',
    cartao: 'Corretor, seu material fica aqui.',
    fachada: DIA,
  },
  '/contato': {
    nome: 'Contato',
    titulo: 'Contato',
    descricao: `Fale com a N3 Construtora em ${cidade}, Santa Catarina: WhatsApp do comercial, e-mail, endereço, mapa e horário.`,
    hora: 'manha',
    cartao: 'Fale com quem constrói.',
    fachada: DIA,
  },
  '/fatos': {
    nome: 'A N3 em fatos',
    titulo: 'A N3 em fatos: Casablanca, Merlot e contato',
    descricao: 'O que está em obra, o que já foi entregue e como falar com a N3 Construtora. Fatos curtos, com data e o post original.',
    hora: 'papel',
    cartao: 'O que está em obra e o que já foi entregue.',
    fachada: DIA,
  },
  '/privacidade': {
    nome: 'Privacidade',
    titulo: 'Privacidade',
    descricao: 'Quais dados o site da N3 Construtora recebe, para que servem, quem recebe e como pedir para apagar.',
    hora: 'papel',
    cartao: 'Privacidade',
    fachada: DIA,
  },
} satisfies Record<string, Pagina>;

export type Rota = keyof typeof paginas;
export const rotas = Object.keys(paginas) as Rota[];
export const dePagina = (rota: Rota): Pagina => paginas[rota];
/** O que entra no sitemap e no llms.txt. */
export const rotasPublicas = rotas.filter((r) => !dePagina(r).semIndice);
export const cartaoDe = (rota: Rota): string => `/og/${rota === '/' ? 'inicio' : rota.slice(1)}.jpg`;
