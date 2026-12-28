import { z } from 'astro/zod';

export const campoDe = <T extends z.ZodType>(tipo: T) =>
  z
    .object({
      v: tipo.nullable(),
      s: z.enum(['confirmado', 'aviso', 'bloqueante']),
      fonte: z.string().trim().min(1, 'Todo dado precisa de fonte'),
    })
    .refine((c: { s: string; v?: unknown }) => c.s !== 'confirmado' || c.v !== null, 'Campo confirmado não pode estar vazio');

/** AAAA-MM quando só o mês é seguro, AAAA-MM-DD quando o dia tem fonte. */
export const dataParcial = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/, 'Use AAAA-MM ou AAAA-MM-DD');

const arquivo = z.string().regex(/^(src\/assets|public)\//, 'Use o caminho a partir da raiz do projeto');

/** Um arquivo em src/config/diario por marco. O post da N3 é a fonte e vira link na página. */
export const marco = z.object({
  data: dataParcial,
  titulo: z.string().min(1),
  post: z.string().regex(/^[\w-]+$/, 'Use só o código do post, o que vem depois de /p/'),
  imagem: arquivo.optional(),
  video: arquivo.optional(),
  previsto: z.boolean().default(false),
  /** Ainda sem confirmação: não aparece no site. */
  rascunho: z.boolean().default(false),
});

const metros = z.number().positive();

/** Imagem com o nome do que ela mostra. */
export const foto = z.object({ arquivo, legenda: z.string().min(1) });

export const planta = z.object({
  id: z.string().min(1),
  arquivo,
  ambientes: z.array(z.object({ nome: z.string().min(1), area: metros })).min(1),
});

export const empreendimento = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    nome: z.string().min(1),
    cidade: campoDe(z.string().min(1)),
    bairro: campoDe(z.string().min(1)).optional(),
    endereco: campoDe(z.string().min(1)).optional(),
    situacao: campoDe(z.enum(['entregue', 'em-obra', 'lancamento'])),
    inicio: campoDe(z.number().int().min(2010)).optional(),
    /** Ano da entrega. Obra ainda não entregue usa previsaoEntrega. */
    ano: campoDe(z.number().int().min(2010)).optional(),
    entregueEm: campoDe(dataParcial).optional(),
    unidades: campoDe(z.number().int().positive()),
    areaMin: campoDe(metros).optional(),
    areaMax: campoDe(metros).optional(),
    registroIncorporacao: campoDe(z.string().min(1)).optional(),
    cartorio: campoDe(z.string().min(1)).optional(),
    previsaoEntrega: campoDe(dataParcial).optional(),
    capa: arquivo.optional(),
    galeria: z.array(foto).default([]),
    plantas: z.array(campoDe(planta)).default([]),
    /** Linhas a mais da ficha técnica, cada uma com a sua fonte. */
    detalhes: z.array(z.object({ rotulo: z.string().min(1), valor: campoDe(z.string().min(1)) })).default([]),
    localizacao: campoDe(z.string().min(1)).optional(),
  })
  .superRefine((e, ctx) => {
    const entregue = e.situacao.s === 'confirmado' && e.situacao.v === 'entregue';
    if (!entregue) {
      // Lei 4.591/64, art. 32, § 3º: sem registro e cartório não há oferta.
      for (const chave of ['registroIncorporacao', 'cartorio', 'previsaoEntrega'] as const) {
        if (!e[chave]) {
          ctx.addIssue({ code: 'custom', path: [chave], message: `${e.nome} não foi entregue: ${chave} é obrigatório` });
        }
      }
      for (const chave of ['registroIncorporacao', 'cartorio'] as const) {
        if (e[chave]?.s === 'aviso') {
          ctx.addIssue({ code: 'custom', path: [chave], message: `${chave} só pode ser confirmado ou bloqueante` });
        }
      }
    }
    if (e.areaMin?.v && e.areaMax?.v && e.areaMin.v > e.areaMax.v) {
      ctx.addIssue({ code: 'custom', path: ['areaMax'], message: 'areaMax menor que areaMin' });
    }
  });

export type EntradaEmpreendimento = z.input<typeof empreendimento>;

/** `empreendimento` vira referência à coleção em src/content.config.ts. */
export const unidade = z.object({
  codigo: z.string().min(1),
  final: z.number().int().positive(),
  andar: z.number().int().positive(),
  area: metros,
  plantaId: z.string().min(1),
  /** Vazio quando a unidade não dá para a fachada da frente. */
  janelaId: z.string().min(1).nullable(),
  /** Quando bate sol. Vazio até a N3 informar: não deduzir pela planta. */
  sol: z.enum(['manha', 'tarde', 'manha-e-tarde']).nullable().default(null),
  situacao: z.enum(['disponivel', 'reservada', 'vendida']),
  preco: z.number().positive().optional(),
  fonte: z.string().min(1),
});
