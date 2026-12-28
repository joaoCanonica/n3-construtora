import { publico } from '../config/campo.ts';
import { empresa } from '../config/empresa.ts';
import type { EntradaEmpreendimento } from '../config/esquema.ts';
import { cartaoDe, dePagina, type Rota } from './paginas.ts';

/** Um nó do schema.org. Campo indefinido some no JSON. */
export type No = { '@type': string | string[]; [campo: string]: unknown };

const NOTA = 'src/lib/dados-estruturados.ts';
const abs = (caminho: string, site: URL | undefined) => (site ? new URL(caminho, site).href : undefined);
/** Sem domínio, o identificador fica relativo. Só acontece fora da Vercel. */
const id = (chave: string, site: URL | undefined) => abs(`/#${chave}`, site) ?? `#${chave}`;

/** A nota do Google fica só no texto da página, nunca aqui. O ano de 2010 não é data de fundação do CNPJ: também fica fora. */
export function daEmpresa(site: URL | undefined): No {
  const e = publico(empresa.endereco);
  const semana = publico(empresa.expediente);
  const fone = publico(empresa.whatsapp);
  if (!e) throw new Error(`${NOTA}: endereço da N3 sem confirmação`);
  return {
    '@type': ['Organization', 'HomeAndConstructionBusiness'],
    '@id': id('n3', site),
    name: empresa.nome,
    legalName: publico(empresa.razaoSocial) ?? undefined,
    taxID: publico(empresa.cnpj) ?? undefined,
    description: `Constrói lofts e apartamentos de 1 quarto em ${e.cidade}, Santa Catarina.`,
    url: abs('/', site),
    logo: abs('/logo-n3.png', site),
    image: abs(cartaoDe('/'), site),
    telephone: fone ? `+${fone.e164}` : undefined,
    email: publico(empresa.email) ?? undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${e.rua}, ${e.numero}, ${e.bairro}`,
      addressLocality: e.cidade,
      addressRegion: e.uf,
      postalCode: e.cep,
      addressCountry: 'BR',
    },
    areaServed: { '@type': 'City', name: e.cidade },
    hasMap: publico(empresa.googleMaps) ?? undefined,
    openingHoursSpecification: semana
      ? { '@type': 'OpeningHoursSpecification', dayOfWeek: semana.dias, opens: semana.abre, closes: semana.fecha }
      : undefined,
    sameAs: [publico(empresa.instagram)].filter(Boolean),
  };
}

export const doSite = (site: URL | undefined): No => ({
  '@type': 'WebSite',
  '@id': id('site', site),
  name: empresa.nome,
  url: abs('/', site),
  inLanguage: 'pt-BR',
  publisher: { '@id': id('n3', site) },
});

export function trilha(rota: Rota, site: URL | undefined): No | null {
  if (rota === '/') return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: (['/', rota] as const).map((r, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: dePagina(r).nome,
      item: abs(r, site),
    })),
  };
}

/** Prédio. A situação vai na descrição: o schema.org não tem campo para "em obra". */
export function doPredio(e: EntradaEmpreendimento, situacao: string, site: URL | undefined, rota?: Rota): No {
  const [unidades, min, max] = [publico(e.unidades), publico(e.areaMin), publico(e.areaMax)];
  return {
    '@type': 'ApartmentComplex',
    '@id': id(e.id, site),
    name: e.nome,
    description: situacao,
    url: rota && abs(rota, site),
    image: rota && abs(cartaoDe(rota), site),
    address: {
      '@type': 'PostalAddress',
      streetAddress: publico(e.endereco) ?? (publico(e.bairro) ? `Bairro ${publico(e.bairro)}` : undefined),
      addressLocality: publico(e.cidade) ?? undefined,
      addressRegion: 'SC',
      addressCountry: 'BR',
    },
    numberOfAccommodationUnits: unidades ? { '@type': 'QuantitativeValue', value: unidades } : undefined,
    accommodationFloorPlan:
      min && max
        ? {
            '@type': 'FloorPlan',
            name: 'Loft',
            floorSize: { '@type': 'QuantitativeValue', minValue: min, maxValue: max, unitCode: 'MTK' },
          }
        : undefined,
  };
}

/** Só com o texto que está na página. */
export const perguntasFrequentes = (itens: { pergunta: string; resposta: string }[]): No => ({
  '@type': 'FAQPage',
  mainEntity: itens.map((i) => ({
    '@type': 'Question',
    name: i.pergunta,
    acceptedAnswer: { '@type': 'Answer', text: i.resposta },
  })),
});

/** "<" escapado: nenhum texto consegue fechar o script. */
export const emJson = (nos: No[]): string =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': nos }).replaceAll('<', '\\u003c');
