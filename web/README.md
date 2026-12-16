# Quadrooss — reconstrução independente

Aplicação em Next.js/React, exportada como site estático. As fotos do Archive vêm de `../media`.

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Journal

Cada post é um arquivo Markdown em `content/journal/`. O nome do arquivo vira o endereço (`mochilao-europeu-09.md` → `/journal/mochilao-europeu-09`). No topo vão os dados; embaixo, o texto do post.

```md
---
title: "Uma última noite sem ter onde dormir"
type: "vlog"              # "vlog" ou "set"
series: "Mochilão Europeu" # opcional; agrupa os episódios no índice
episode: 9                # opcional
place: "Madrid"           # opcional
credit: "Quadrooss & Icaro" # opcional, usado nos sets
date: "2026-08-11"
duration: "24 min"
youtube: "https://youtu.be/gSXH2HshB7Q"
excerpt: "Primeiro parágrafo, usado no card e na abertura do post."
featured: true            # opcional; sem nenhum, o destaque é o post mais recente
---

Texto do post, em parágrafos.
```

- Post com texto ganha página própria. Post sem texto (como os sets) abre direto no YouTube.
- A thumbnail vem do próprio YouTube: no build, `scripts/prepare-media.mjs` baixa a maior versão disponível pelo ID do vídeo, recorta as faixas pretas e gera WebP em `public/media/journal/`. Sem internet no build, o site usa o endereço da thumbnail no YouTube.
- Os campos são validados no build (`src/lib/journal.ts`): faltou um obrigatório, o build para e diz em qual arquivo.
- O formato é o que CMS baseados em Git (Pages CMS, Sveltia, Decap) editam, então dá para ligar um depois sem mudar as páginas.

## Archive: galerias

A lista "Gallery" embaixo do domo da `/archive` vem de `content/gallery`, um arquivo Markdown por galeria. O nome do arquivo vira o endereço: `viagens.md` abre em `/archive/viagens`.

```md
---
title: Viagens
descriptor: Estrada
order: 2
cover: R3143875_IMG_2729.webp
photos:
  - R3143875_IMG_2729.webp
  - B3143875_IMG_0597.webp
---

Texto curto de abertura da galeria (opcional).
```

- `photos` são nomes de arquivo da pasta `/media` na raiz do repositório, a mesma usada pelo domo. A ordem da lista é a ordem na página.
- `cover` é opcional; sem ela, a primeira foto vira a capa.
- `order` define a posição na lista da Archive.
- Uma foto pode estar em mais de uma galeria, ou em nenhuma (aí aparece só no domo).
- Para criar uma galeria nova, basta um arquivo novo. O build avisa com o nome do arquivo se faltar um campo ou se uma foto não existir em `/media`.

## Idiomas (PT-BR e EN-US)

O site existe em português nos endereços atuais e em inglês sob `/en` (`/en/work`, `/en/journal/...`).

- **Escolha automática:** `functions/_middleware.js` roda no Cloudflare Pages. Na primeira visita, quem acessa do Brasil fica em português e o resto do mundo vai para a mesma página em inglês. A escolha fica salva no cookie `qd_lang`.
- **Escolha manual:** o seletor PT-BR / EN-US (no topo, e no menu do celular) troca de idioma e grava o cookie. Depois disso o país não manda mais: o endereço é respeitado.
- **Robôs e prévias de link** (Google, WhatsApp, Instagram...) nunca são redirecionados.
- **Teste:** só em previews (`<branch>.quadrooss-site.pages.dev`), `?__country=US` simula uma visita daquele país. Limpe o cookie `qd_lang` antes.

Onde ficam os textos:

- Interface (menus, botões, rótulos): `src/i18n/ui.ts`.
- Journal: `content/journal/en/<mesmo slug>.md` com `title`, `excerpt`, `place`, `series` e o texto traduzido. O que faltar usa o português.
- Galerias: `title_en`, `descriptor_en` e `intro_en` no próprio arquivo da galeria.
- Créditos do Work: os cargos passam por `src/i18n/credits.ts`.
- Página Contact: título "Fechado com boas ideias..." em `src/i18n/ui.ts` (`contact`), o mesmo texto que aparece na Home antes do formulário; formulário em `src/components/contact/project-form.tsx`.
- Formulário da Home: `src/components/contact-wizard.tsx`.
- About: `src/views/about.tsx`.

Cada página tem a sua versão em `src/views/`, usada pelas rotas em português (`src/app/<página>`) e em inglês (`src/app/en/<página>`).

## Build e deploy (Cloudflare Pages)

O site é 100% estático. `npm run build` gera HTML, CSS, JS e imagens em `out/`, e o Cloudflare Pages publica essa pasta a cada push no `main`.

Configuração do projeto no Cloudflare Pages:

| Campo | Valor |
| --- | --- |
| Production branch | `main` |
| Framework preset | `Next.js (Static HTML Export)` |
| Root directory | `web` |
| Build command | `npm run build` |
| Build output directory | `out` |
| Variável `NODE_VERSION` | `22` (também definido em `.node-version`) |

O repositório inteiro é clonado no build, então o `prebuild` continua lendo as imagens de `../media`.

Como não existe servidor de imagens na exportação estática, `scripts/prepare-media.mjs` gera versões WebP de tudo que está em `public/images` em cada largura de `src/lib/image-sizes.json`, e `src/lib/image-loader.ts` aponta o `next/image` para esses arquivos. Ao adicionar uma imagem em `public/images`, não é preciso fazer mais nada: o build cria as variantes.

O que a exportação estática não aceita: rotas de API, Server Actions, `headers()`/`cookies()`, redirects e rewrites no `next.config.ts`. Cabeçalhos HTTP ficam em `public/_headers` e redirecionamentos, se um dia forem necessários, em `public/_redirects` (formato do Cloudflare Pages).

Para conferir localmente o que vai ao ar:

```bash
npm run build
npx serve out
```

## Page loader

O componente do loader está preparado, mas desativado até o MP4 final ser adicionado em `public/motion/page-loader.mp4` e o frame de corte para preto ser validado.

Para habilitá-lo localmente:

```bash
NEXT_PUBLIC_PAGE_LOADER=true npm run dev
```

O timing definitivo da passagem para `#000` deve ser medido no vídeo, não estimado.
