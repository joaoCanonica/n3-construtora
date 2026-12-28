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

COMANDOS
pnpm dev            servidor local, com a faixa de pendências
pnpm build          produção: falha se houver pendência bloqueante. No endereço da Vercel, sem domínio próprio, sai com noindex
pnpm build:previa   mesma saída, com noindex, para mostrar à N3 e medir desempenho.
pnpm check          tipos, testes e manifesto de mídia
pnpm qa             navegador contra o build: telas, axe, teclado, 3D e palavras proibidas. Ver docs/QA.md
pnpm midia          atualiza media.manifest.json depois de pôr ou tirar arquivo

ONDE FICA CADA COISA
src/config/              todo dado publicado, cada um com valor, status e fonte. Ler sempre com publico() de src/config/campo.ts
src/config/diario/       diário da obra: um arquivo .md por marco, na pasta do prédio. Marco novo = arquivo novo
src/config/guardados.ts  prédio fora do lançamento, hoje o Cartier, com o passo a passo para voltar
src/config/dados.ts      reúne o que a trava do build confere. Config nova entra aqui
src/lib/contato.ts       única função que gera link de WhatsApp
src/lib/midia.ts         única porta para texto alternativo e aviso de imagem ilustrativa
src/lib/indicacao.ts     link do corretor (?c=nome) e o "Indicado por" na mensagem
src/lib/paginas.ts       título, descrição e cartão de cada página. Página nova entra aqui
src/lib/fatos.ts         fatos curtos de /fatos e do llms.txt. Mudou um fato: trocar FATOS_EM
src/pages/corretores/enviar.astro   única rota no servidor: cadastro do corretor. Chaves em .env.example
docs/N3_PACOTE_PROMPTS_CODE.md   sequência do trabalho: uma sessão = um prompt = um commit
