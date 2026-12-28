import { publico, type Campo } from '../config/campo.ts';
import { empreendimentos } from '../config/empreendimentos.ts';
import { empresa } from '../config/empresa.ts';
import { cidade } from '../config/cidade.ts';
import type { EntradaEmpreendimento } from '../config/esquema.ts';
import type { Fonte } from '../config/perguntas.ts';
import { dataPorExtenso } from './formato.ts';

/** Dia da última revisão desta lista. Trocar quando um fato mudar. */
export const FATOS_EM = '2026-12-28';

export type Fato = { pergunta: string; resposta: string; fonte?: Fonte };

/** "Instagram da N3, publicação XYZ" vira link para o post. */
export function postDe(campo: Campo<unknown> | undefined): Fonte | undefined {
  const codigo = /publicação ([\w-]+)/.exec(campo?.fonte ?? '')?.[1];
  return codigo ? { nome: 'Post da N3', url: `https://www.instagram.com/p/${codigo}/` } : undefined;
}

const lugar = (e: EntradaEmpreendimento) => {
  const [bairro, onde] = [publico(e.bairro), publico(e.cidade)];
  return bairro ? `no bairro ${bairro}, em ${onde}` : `em ${onde}`;
};

/** Situação de um prédio em uma frase. Sem situação confirmada, não há fato. */
export function situacaoDe(e: EntradaEmpreendimento): Fato | null {
  const situacao = publico(e.situacao);
  if (!situacao) return null;
  const [unidades, min, max] = [publico(e.unidades), publico(e.areaMin), publico(e.areaMax)];
  const fonte = postDe(e.situacao);
  const fim = fonte ? { fonte } : {};
  if (situacao === 'entregue') {
    const quando = publico(e.entregueEm);
    return {
      pergunta: `O ${e.nome} já foi entregue?`,
      resposta: `Sim. O ${e.nome}, ${lugar(e)}, foi entregue${quando ? ` em ${dataPorExtenso(quando)}` : ''}.${unidades ? ` São ${unidades} unidades.` : ''}`,
      ...fim,
    };
  }
  const previsao = publico(e.previsaoEntrega);
  return {
    pergunta: `O ${e.nome} já foi entregue?`,
    resposta: [
      `Não. O ${e.nome}, ${lugar(e)}, ${situacao === 'em-obra' ? 'está em obra' : 'está em lançamento'}.`,
      previsao && `A entrega está prevista para ${dataPorExtenso(previsao)}.`,
      unidades && min && max && `São ${unidades} lofts, de ${min} a ${max} m².`,
    ]
      .filter(Boolean)
      .join(' '),
    ...fim,
  };
}

const fatos = (...f: (Fato | null | false | undefined)[]): Fato[] => f.filter((x): x is Fato => Boolean(x));
const e = publico(empresa.endereco);
const populacao = cidade.populacao.map(publico).filter((p) => p !== null).at(-1);
const numero = new Intl.NumberFormat('pt-BR');
const FRENTE = ['casablanca', 'merlot', 'cartier'];
const frente = FRENTE.flatMap((id) => empreendimentos.filter((p) => p.id === id));
const anteriores = empreendimentos.filter((p) => !FRENTE.includes(p.id) && publico(p.situacao) === 'entregue');
const cidades = [...new Set(anteriores.map((p) => publico(p.cidade)))];

export const gruposDeFatos: { titulo: string; itens: Fato[] }[] = [
  { titulo: 'Os prédios', itens: fatos(...frente.map(situacaoDe), {
      pergunta: 'O que a N3 entregou antes?',
      resposta: cidades
        .map((onde) => `${anteriores.filter((p) => publico(p.cidade) === onde).map((p) => p.nome).join(' e ')}, em ${onde}.`)
        .join(' '),
    }) },
  {
    titulo: 'A empresa',
    itens: fatos(
      { pergunta: 'O que a N3 constrói?', resposta: `Lofts e apartamentos de 1 quarto em ${e?.cidade}, Santa Catarina.` },
      { pergunta: 'Desde quando?', resposta: `Construindo desde ${publico(empresa.construindoDesde)}. Começou em Blumenau.` },
      { pergunta: 'Qual é a razão social?', resposta: `${publico(empresa.razaoSocial)}, CNPJ ${publico(empresa.cnpj)}.` },
      e && { pergunta: 'Onde fica?', resposta: `${e.rua}, ${e.numero}, bairro ${e.bairro}, ${e.cidade}/${e.uf}, CEP ${e.cep}.` },
      {
        pergunta: 'Como falar com a N3?',
        resposta: `WhatsApp ${publico(empresa.whatsapp)?.exibicao} ou ${publico(empresa.email)}. ${publico(empresa.horario)}.`,
      },
    ),
  },
  {
    titulo: 'A cidade',
    itens: fatos(
      populacao && {
        pergunta: 'Quantas pessoas moram em Tijucas?',
        resposta: `${numero.format(populacao.pessoas)}, pela estimativa do IBGE para ${populacao.ano}.`,
        fonte: populacao.fonte,
      },
    ),
  },
];
