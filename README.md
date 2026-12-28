# N3 Construtora

Site da N3 Construtora e Incorporadora, feito pela WAXLO em Astro.

```bash
pnpm install
pnpm dev
```

- `pnpm check` confere tipos, testes e manifesto de mídia.
- `pnpm qa` confere o build no navegador. O passo a passo e o último resultado estão em `docs/QA.md`.
- `pnpm build` é produção. **Falha de propósito** enquanto houver dado bloqueante em `src/config`, e mostra a lista.
- `pnpm build:previa` gera o site com `noindex`, para mostrar à N3 antes de tudo estar confirmado. Os previews da Vercel usam esse modo sozinhos. A produção também, enquanto faltar resposta da N3 e `dominio` estiver vazio em `src/config/empresa.ts`. Com o domínio preenchido, pendência bloqueante volta a parar o build.

Regras do projeto e mapa do código: `CLAUDE.md`. Sequência do trabalho: `docs/N3_PACOTE_PROMPTS_CODE.md`.

## Confirmar um dado

Em `src/config`, troque `bloqueante(null, ...)` ou `aviso(...)` por `confirmado(valor, 'de onde veio')`.

## Pôr uma foto ou vídeo

Copie o arquivo para `src/assets` ou `public/video` e rode `pnpm midia`. Ele entra travado em `media.manifest.json` até ter origem, texto alternativo e, se alguém for reconhecível, autorização.

## Cadastro do corretor

O formulário de `/corretores` é a única parte que roda no servidor. Ele manda um e-mail à N3 e abre o WhatsApp com a mensagem pronta.

1. Crie a conta na Resend **com o e-mail comercial da N3**. Sem domínio próprio, a Resend só entrega para o e-mail dono da conta.
2. Ponha `RESEND_API_KEY` na Vercel, só em Production. Sem ela, o cadastro segue só pelo WhatsApp.
3. Com o domínio verificado na Resend, preencha `EMAIL_REMETENTE`.
4. No Firewall da Vercel, crie um limite de envios para `POST /corretores/enviar`. O código já limita a cinco por acesso a cada dez minutos, mas cada instância conta sozinha.

## Google e assistentes de IA

Título, descrição e cartão de compartilhamento ficam em `src/lib/paginas.ts`. O sitemap, o `robots.txt`, o `llms.txt` e os dados estruturados saem dos mesmos dados do site.

Enquanto a N3 não tem domínio, o endereço vem da Vercel. Deixe ligada a opção que expõe as variáveis de sistema no projeto. Com o domínio, preencha `dominio` em `src/config/empresa.ts`.

O que a N3 precisa arrumar fora do site está em `docs/CHECKLIST_N3.md`.

## O que não é do site

`docs/`, `prototipo/`, `assets/`, `videos/` e `n3-repo-kit/` são material de trabalho e não vão para o deploy.
