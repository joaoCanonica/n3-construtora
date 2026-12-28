import type { z } from 'astro/zod';
import type { empreendimento, unidade } from '../config/esquema.ts';
import { fachadas, type Janela } from '../config/fachadas.ts';

export type Unidade = z.output<typeof unidade>;
type Entrada = z.input<typeof unidade> & { empreendimento: string };
type Predio = Pick<z.input<typeof empreendimento>, 'id' | 'plantas' | 'unidades'>;

export const SITUACAO = {
  disponivel: { nome: 'Disponível', janela: 'acesa' },
  reservada: { nome: 'Reservada', janela: 'meia-luz' },
  vendida: { nome: 'Vendida', janela: 'apagada' },
} as const;

export const SOL = { manha: 'Sol da manhã', tarde: 'Sol da tarde', 'manha-e-tarde': 'Sol de manhã e à tarde' } as const;

const area = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
export const metros = (m: number): string => `${area.format(m)}\u00a0m²`;

/** Uma linha do espelho. Fachada, planta de andar, painel e tabela leem daqui: não há como divergirem. */
export type Linha = {
  ancora: string;
  codigo: string;
  final: number;
  andar: number;
  area: number;
  plantaId: string;
  situacao: Unidade['situacao'];
  situacaoNome: string;
  sol: string | null;
  vista: 'Frente' | 'Fundos e laterais';
  janela: Janela | null;
  preco: number | null;
  /** Descrição completa, para o nome acessível do botão. */
  descricao: string;
};

export function montarEspelho(unidades: Unidade[], janelas: Janela[]): Linha[] {
  return unidades
    .map((u): Linha => {
      const janela = janelas.find((j) => j.id === u.janelaId) ?? null;
      const situacaoNome = SITUACAO[u.situacao].nome;
      return {
        ancora: `unidade-${u.codigo.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        codigo: u.codigo,
        final: u.final,
        andar: u.andar,
        area: u.area,
        plantaId: u.plantaId,
        situacao: u.situacao,
        situacaoNome,
        sol: u.sol && SOL[u.sol],
        vista: janela ? 'Frente' : 'Fundos e laterais',
        janela,
        preco: u.preco ?? null,
        descricao: `Unidade ${u.codigo}, ${u.andar}º andar, ${metros(u.area)}, ${situacaoNome.toLowerCase()}`,
      };
    })
    .sort((a, b) => a.andar - b.andar || a.final - b.final);
}

/** Erros da tabela que o esquema de cada unidade não pega. O build para se houver algum. */
export function conferirUnidades(unidades: Entrada[], predios: Predio[]): string[] {
  const erros: string[] = [];
  const vistos = new Set<string>();
  const repetido = (chave: string) => vistos.has(chave) || !vistos.add(chave);

  for (const u of unidades) {
    const nome = `${u.empreendimento} ${u.codigo}`;
    const predio = predios.find((p) => p.id === u.empreendimento);
    if (!predio) {
      erros.push(`${nome}: empreendimento não existe`);
      continue;
    }
    if (repetido(nome)) erros.push(`${nome}: código repetido`);
    if (!predio.plantas?.some((p) => p.v?.id === u.plantaId)) erros.push(`${nome}: planta "${u.plantaId}" não existe`);
    if (u.janelaId) {
      if (!fachadas[u.empreendimento]?.janelas.some((j) => j.id === u.janelaId)) {
        erros.push(`${nome}: janela "${u.janelaId}" não existe`);
      }
      if (repetido(`${u.empreendimento} janela ${u.janelaId}`)) erros.push(`${nome}: janela "${u.janelaId}" já é de outra unidade`);
    }
  }
  for (const p of predios) {
    const n = unidades.filter((u) => u.empreendimento === p.id).length;
    const total = p.unidades.v;
    // Tabela pela metade mostraria menos unidades do que o prédio tem.
    if (n && total && n !== total) erros.push(`${p.id}: a tabela tem ${n} unidades e o prédio tem ${total}`);
  }
  return erros;
}

/** Opções de metragem mínima: só valores que mudam o resultado. */
export function faixasDeArea(linhas: Linha[]): number[] {
  const inteiros = [...new Set(linhas.map((l) => Math.floor(l.area)))].sort((a, b) => a - b);
  return inteiros.slice(1);
}
