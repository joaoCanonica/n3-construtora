# N3 CONSTRUTORA · PACOTE DE PROMPTS PARA O CLAUDE CODE (SUPER PREMIUM)

> WAXLO · 27/12/2026 · **uma sessão = um prompt = um commit**
> Trabalhe na branch `site` (leve). A `main` guarda os originais e não precisa ser clonada:
> `git clone --single-branch -b site https://github.com/joaoCanonica/n3-construtora.git`
> Prompts 2 e 4: melhor modelo e esforço máximo. Os outros, padrão.

---

## BLOCO DE CONTEXTO (o Prompt 0 salva em CLAUDE.md e AGENTS.md)

```
PROJETO: site super premium da N3 Construtora e Incorporadora Ltda (CNPJ 26.501.249/0001-74, Rua Geraldo Rebelo,
1450, Universitário, Tijucas/SC, 88201-570). Constrói lofts e apartamentos de 1 quarto. Agência: WAXLO. pt-BR.

QUEM LÊ, em ordem: investidor que quer alugar; quem compra o primeiro apê; corretor parceiro.
TOM: conversa franca de quem constrói. Frase curta, fato, detalhe concreto. A N3 já escreveu "não é para todo mundo".

VERDADE
1. Dado só aparece se estiver em src/config como "confirmado". Status: confirmado | aviso | bloqueante.
   Build de produção falha com bloqueante; em dev aparece a lista de pendências.
2. Casablanca: EM OBRA, 26 lofts, 31 a 38 m², entrega prevista para setembro de 2027. Nunca "entregue", nunca
   "março/abril". Merlot: entregue em setembro de 2024. Cartier: fase, prazo e unidades BLOQUEANTES.
3. Dizer "construindo desde 2010". O CNPJ é de 2016: não dizer "empresa fundada em 2010 com este CNPJ".
4. População de Tijucas: 58.695 (IBGE, estimativa 2025). PROIBIDO "70 mil" e "100 mil em 3 anos".
5. PROIBIDO: "rentabilidade garantida", "retorno garantido", "40% ao ano", projeção de valorização,
   AggregateRating, depoimento inventado, contador de números, "excelência", "sonho", "patrimônio que conta histórias".
6. Página de unidade à venda exige número do registro da incorporação e cartório (Lei 4.591/64, art. 32, § 3º).
7. Render: "Imagem ilustrativa". 3D: "Modelo 3D ilustrativo, feito a partir da planta publicada pela N3".
8. Pessoa identificável só com autorizacao:true no media.manifest.json.

VISUAL — assinatura "CABE": um loft em escala real e um dia dentro dele. A cor do site é a hora do dia.
Cores: verde #14302A · ouro #C9A867 (nunca para texto pequeno em fundo claro) · ouro-texto #7A5F2C ·
noite #0D221D · papel #F3F2ED · manhã #D9DFDC · dia #EFEBE0 · fim de tarde #D9AE86 · apoio #47605A.
Fontes: Alegreya Sans 300 (títulos e números, "lnum") e Red Hat Text variável (texto). Self-hosted.
NÃO FAZER: rótulo pequeno em caixa alta acima de título, numeração 01/02/03, cards iguais em grade, fade-up em tudo,
vidro fosco, gradiente dourado, serifa itálica em uma palavra do título, ícone sem função, carrossel automático.

STACK: Astro estático, TypeScript strict, pnpm. Three.js só na home, carregado depois do LCP. Sem GSAP/Lenis.
METAS: LCP < 2 s no 4G, CLS < 0,05, INP < 200 ms, Lighthouse ≥ 95, JS inicial < 35 KB gz (fora o 3D), AA.
prefers-reduced-motion e ausência de WebGL têm versão completa: a planta no lugar do 3D e todos os textos.

CONTATO: WhatsApp comercial 55 47 98830-6000 · comercial.n3construtora@gmail.com · seg a sex, 9h às 17h30.
REFERÊNCIA VIVA: prototipo/n3-prototipo.html (abrir) e prototipo/fonte.html (ler). Reaproveite o código.
```

---

## PROMPT 0 — Fundação

```
Leia docs/N3_INVESTIGACAO_CLIENTE.md e docs/N3_MAPA_MIDIA.md. Salve o BLOCO DE CONTEXTO em CLAUDE.md e AGENTS.md.
1. Crie o projeto Astro na raiz sem apagar src/assets, public, docs e prototipo. Exclua docs/ e prototipo/ do deploy.
2. src/config/empresa.ts com Campo<T> = { v: T|null; s: 'confirmado'|'aviso'|'bloqueante'; fonte: string }.
   confirmado: razão social, CNPJ, endereço da sede, WhatsApp, e-mail, horário, Instagram, nota do Google
   (5,0 com 82 avaliações, lida em 27/12/2026). aviso: telefone 99967-6467, uso do nome Amanda, espanhol.
3. Content collection "empreendimentos" (Zod): nome, cidade, bairro, situacao ('entregue'|'em-obra'|'lancamento'),
   ano, unidades, areaMin, areaMax, registroIncorporacao, cartorio, previsaoEntrega, marcos[], galeria[].
   Preencha com a tabela da investigação. registroIncorporacao e cartorio de Casablanca e Cartier = bloqueante.
   Cartier: situacao, unidades e previsaoEntrega = bloqueante.
4. Content collection "unidades" (vazia, com schema): empreendimento, codigo, final, andar, area, plantaId, janelaId,
   situacao ('disponivel'|'reservada'|'vendida'), preco opcional. Sem dado inventado.
5. src/lib/contato.ts: única função que gera link de WhatsApp, com mensagem por contexto.
6. media.manifest.json por script: arquivo, origem, pessoaIdentificavel, autorizacao, alt, ilustrativa.
7. Layout base, metadados, favicon, skip-link, faixa de pendências só em localhost.
ACEITE: dev passa; build de produção falha listando os bloqueantes. Commit "chore: fundação".
```

## PROMPT 1 — Sistema visual

```
Tokens em CSS (cores, escala tipográfica fluida, espaços), fontes self-hosted com preload só da Alegreya 300.
Componentes: Topo (some ao descer, volta ao subir, muda de cor conforme a seção), Botão, Campo de faixa,
Linha do tempo horizontal com scroll-snap, Tabela de ficha, Pergunta (details/summary), Rodapé, Aviso ilustrativo.
Data attribute data-hora="manha|dia|tarde|noite" em cada seção define fundo, texto e botão, todos com contraste AA.
Página /_sistema só em dev com tudo.
ACEITE: capturas 390 e 1440; contraste testado com axe; nenhuma cor fora dos tokens. Commit "feat: sistema visual".
```

## PROMPT 2 — CABE (abertura 3D) · esforço máximo

```
Porte prototipo/fonte.html para src/components/Cabe/ em módulos: horas.ts, luz.ts, planta.ts, moveis.ts, camera.ts,
fachada.ts, index.ts. A planta usa 83,03 px por metro sobre a imagem publicada: não mude as medidas.
1. HTML primeiro: título, textos e botões existem sem JS. A planta (plantas/casablanca-areas.webp) é o LCP.
   O Three.js entra em idle depois do LCP e faz crossfade com a planta.
2. Seis horas: 06:40 vazio, 07:25 café, 14:30 trabalho, 18:10 chegada, 20:30 amigos, 23:10 silêncio.
   Cada botão do trilho leva à hora. Teclado e leitor de tela funcionam.
3. Eleve o acabamento em relação ao protótipo: oclusão de contato assada em textura, tecido com dobras no lençol,
   reflexo leve no porcelanato, cortina na janela do quarto, bordas chanfradas na bancada. Sem baixar modelo da internet
   com licença duvidosa.
4. Desempenho: máx. 120 draw calls (junte geometrias estáticas), sombra 1024 no celular, DPR máx. 1,75, renderizar só
   quando o progresso muda, pausar fora da tela, dispose ao sair.
5. A saída: a câmera sai pela janela e o zoom revela a fachada noturna. Sem corte visível.
ACEITE: 60 fps em desktop comum e 30+ em celular médio; LCP < 2 s; capturas nas 6 horas em 390 e 1440; versão sem WebGL
e com movimento reduzido conferidas. Commit "feat: cabe".
```

## PROMPT 3 — Home

```
Abaixo da abertura, nesta ordem:
1. "A obra, do jeito que ela está." (noite) — linha do tempo com os 7 marcos do protótipo. Clipe só toca no hover/foco
   e no celular quando centralizado; poster sempre. Link para /obra.
2. "Por trás da parede" (dia) — três fatos com imagem grande, sem cards: conexões Tigre; água, gás e energia individuais;
   massa acrílica no banheiro para o reparo depois do inquilino.
3. "Faça a conta com os seus números." (papel) — versão curta, link para /faca-a-conta.
4. "Em 2010, o dono era o auxiliar da própria obra." (manhã) — história e linha do tempo.
5. O que dizem: nota 5,0 com 82 avaliações, data e link para o Google. Trechos só com autorização dos autores.
6. "Corretor, seu material fica aqui." (ouro).
Rodapé com registro de incorporação quando confirmado.
ACEITE: textos do protótipo mantidos, sem frase nova que afirme dado. Commit "feat: home".
```

## PROMPT 4 — Escolha a janela + /casablanca · esforço máximo

```
/casablanca: galeria (fachada, hall, living, dormitório, salão), ficha técnica, planta com áreas, localização, obra.
ESPELHO NA FACHADA: as 18 janelas da frente são botões sobre fachada-noite.webp (coordenadas no protótipo).
São 26 lofts: os que não dão para a frente entram em uma segunda vista "Fundos e laterais" em planta de andar.
Janela -> unidade vem de unidades.janelaId. Acesa = disponível, apagada = vendida, meia-luz = reservada, sempre com texto
além da cor. Ao escolher: painel com final, andar, área, planta, sol, situação e botão "Perguntar sobre esta unidade".
Sem dados da N3 em "unidades", o módulo mostra "Consulte as unidades disponíveis" e NÃO simula ocupação.
Filtros: metragem e andar. Alternativa em tabela acessível.
Tour em vídeo se a N3 enviar o original.
/cartier: mesma estrutura; fica fora do menu e com noindex enquanto houver bloqueante.
ACEITE: funciona por teclado; tabela e fachada mostram o mesmo dado; registro visível junto da oferta. Commit "feat: casablanca".
```

## PROMPT 5 — /faca-a-conta

```
Porte o simulador do protótipo. Entradas: valor, aluguel, meses vazio, taxa da imobiliária, condomínio nos meses vazios,
IPTU e manutenção, e um bloco opcional "entrada e parcelas". Saídas: sobra por mês, por ano, percentual líquido e bruto.
- Fórmula em src/lib/conta.ts com testes. Referência: 270000 / 1900 / 1 / 10% / 300 / 1200 = R$ 17.310 por ano,
  R$ 1.443 por mês (arredondado), 6,4% líquido, 8,4% bruto.
- Texto fixo: simulação, não inclui valorização, ITBI, escritura, financiamento nem mobília, não é promessa.
- Referência de aluguel com data e link da fonte, em config, para atualizar.
- Estado na URL para compartilhar; botão envia a conta pronta no WhatsApp; imprimir sai em 1 página.
ACEITE: testes passam; nenhuma palavra "garantido". Commit "feat: conta".
```

## PROMPT 6 — /obra, /antes-de-comprar, /a-n3, /tijucas

```
/obra: diário completo do Casablanca em Markdown (um arquivo por marco: data, título, texto, mídia, link do post).
Publicar um marco novo = criar um arquivo. Mostrar "última atualização". Barra de etapas concluídas, sem % inventado.
/antes-de-comprar: perguntas diretas. O que é registro de incorporação? Tem patrimônio de afetação? A vaga tem
matrícula? Posso alugar por temporada? O que vem instalado? Quem conserta depois da entrega? Resposta sem fonte = bloqueante.
/a-n3: história dos dois, obras entregues, homenagem da ACIT/CDL. Não citar episódios pessoais difíceis nem a vida da família.
/tijucas: 30.960 (2010), 51.592 (2022), 58.695 (2025), Univali, IFSC em implantação, distâncias medidas. Fonte e data.
ACEITE: cada número com fonte na página. Commit "feat: conteúdo".
```

## PROMPT 7 — /corretores e contato

```
/corretores (fase 1, sem login): cadastro com nome, CRECI, imobiliária, WhatsApp e consentimento. Envia ao WhatsApp e ao
e-mail da N3. Mostra o que há no kit: plantas, imagens com aviso ilustrativo, memorial, situação da obra.
Gerador de link: o corretor digita o nome e recebe um link do Casablanca com ?c=nome; as mensagens de WhatsApp desse
visitante levam "indicado por". Guardar só em sessionStorage.
/contato: WhatsApp, e-mail, endereço, mapa estático com link, horário. /privacidade.
FASE 2, NÃO implementar agora: portal do comprador (login, fotos da unidade, documentos, chamados) e
área do corretor com login e reserva. Deixar só docs/FASE-2.md com escopo.
ACEITE: formulário funciona sem JS; honeypot e limite de envio. Commit "feat: corretores e contato".
```

## PROMPT 8 — SEO e GEO

```
Títulos e descrições por intenção: loft em Tijucas, apartamento de 1 quarto Tijucas, investir em Tijucas, construtora Tijucas.
JSON-LD: Organization + HomeAndConstructionBusiness (sem AggregateRating), ApartmentComplex por empreendimento,
FAQPage em /antes-de-comprar, BreadcrumbList. sitemap, robots, canonical, OG por página com fachada.
llms.txt e uma página de fatos curtos que corrija o que o Google diz hoje: Casablanca em obra, Merlot entregue, situação do
Cartier assim que confirmada.
Checklist para a N3: pôr o site no Perfil da Empresa no Google (hoje vazio) e no Linktree.
ACEITE: validador sem erro; nenhuma afirmação fora do config. Commit "feat: seo e geo".
```

## PROMPT 9 — QA final

```
Playwright em 390, 768, 1440 e 1920: capturas de todas as páginas e das 6 horas da abertura. axe sem erro sério.
Lighthouse móvel ≥ 95 nas 4 notas. Sem overflow. Teclado completo. Reduced motion, sem WebGL e sem JS conferidos.
Busca no build por: "garantid", "70 mil", "40%", "sonho", "excelência", "março", "abril de 2027". Só 28 de abril de 2025 pode.
Peso da home sem 3D < 900 KB. Liste o que ainda está bloqueante. Commit "chore: qa".
```
