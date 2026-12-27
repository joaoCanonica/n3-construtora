# N3 Construtora

Site da N3 Construtora e Incorporadora, feito pela WAXLO em Astro.

```bash
pnpm install
pnpm dev
```

- `pnpm check` confere tipos, testes e manifesto de mídia.
- `pnpm build` é produção. **Falha de propósito** enquanto houver dado bloqueante em `src/config`, e mostra a lista.
- `pnpm build:previa` gera o site com `noindex`, para mostrar à N3 antes de tudo estar confirmado. Os previews da Vercel usam esse modo sozinhos.

Regras do projeto e mapa do código: `CLAUDE.md`. Sequência do trabalho: `docs/N3_PACOTE_PROMPTS_CODE.md`.

## Confirmar um dado

Em `src/config`, troque `bloqueante(null, ...)` ou `aviso(...)` por `confirmado(valor, 'de onde veio')`.

## Pôr uma foto ou vídeo

Copie o arquivo para `src/assets` ou `public/video` e rode `pnpm midia`. Ele entra travado em `media.manifest.json` até ter origem, texto alternativo e, se alguém for reconhecível, autorização.

## O que não é do site

`docs/`, `prototipo/`, `assets/`, `videos/` e `n3-repo-kit/` são material de trabalho e não vão para o deploy.
