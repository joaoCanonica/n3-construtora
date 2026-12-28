# QA final

Feito em 28 de dezembro de 2026, sobre o build. Para repetir:

1. `pnpm build:previa`
2. `pnpm preview --port 4400`, em outro terminal
3. `pnpm qa`, ou uma parte só: `build`, `modos`, `teclado`, `paginas`, `abertura`

As capturas vão para `qa/`, fora do Git.

## O que passou

| Item | Resultado |
|---|---|
| 11 páginas em 390, 768, 1440 e 1920 | sem rolagem lateral, sem erro de JS, sem link quebrado |
| axe nas mesmas telas | nenhuma violação |
| Seis horas da abertura, com 3D, nas quatro larguras | todas chegam e param no lugar certo |
| Teclado em 390 e 1440 | tudo se alcança com Tab, foco visível e nunca atrás do topo |
| Movimento reduzido, sem WebGL e sem JS | planta e seis textos presentes, 3D não é baixado |
| Palavras proibidas | nenhuma. "Abril" só em 28 de abril de 2025 |
| Peso da home sem o 3D | 558 KB no celular, 289 KB no desktop. Meta: 900 KB |
| JS inicial da home | 6 KB. Meta: 35 KB |

## Lighthouse móvel

Medido em servidor local, com gzip e 4G simulado. Para tirar o `noindex`, a cópia medida tinha um registro de incorporação de teste. Acessibilidade, boas práticas e SEO deram 100 em todas.

| Página | Desempenho | LCP |
|---|---|---|
| Home | 100 | 1,4 s |
| Casablanca | 99 | 2,0 s |
| A N3 | 100 | 1,4 s |
| As outras oito | 100 | até 0,9 s |

- **Home:** o Lighthouse roda sem placa de vídeo, então mede a versão com a planta. Com o 3D ligado nessa máquina, a nota era 68. O 3D precisa ser medido em aparelho.

## Falta conferir em aparelho

- [ ] Abertura 3D em um celular Android intermediário e em um iPhone: meta de 30 quadros por segundo.
- [ ] Abertura 3D em um notebook comum: meta de 60 quadros por segundo.
- [ ] Rolagem da home no Safari.
- [ ] INP com uso real, abaixo de 200 ms, depois da publicação.
- [ ] E-mail do cadastro do corretor, com a chave da Resend.

## O que ainda trava a publicação

Sete respostas da N3. `pnpm build` mostra a lista atual.

**Casablanca**
1. Número do registro de incorporação
2. Cartório do registro
3. Tem patrimônio de afetação averbado?
4. A vaga tem matrícula própria?
5. A convenção permite aluguel por temporada?
6. Quem atende depois da entrega, e com quais prazos de garantia?

**Site**

7. Por quanto tempo a N3 guarda o cadastro do corretor

## Cartier, fora do lançamento

Saiu do site em 28 de dezembro de 2026. Os dados estão em `src/config/guardados.ts`, com o passo a passo para voltar. Faltam situação, número de unidades, previsão de entrega, número do registro e cartório.
