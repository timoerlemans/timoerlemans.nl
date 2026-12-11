# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal website of Tim Oerlemans (scrum master, former front-end developer), built with **11ty (Eleventy) v3**. Deployed to Netlify at https://tim.oerlemans.dev. Node >= 24.0.0, pnpm as package manager. Spec: `docs/superpowers/specs/2026-12-07-website-redesign-scrum-master-design.md`.

## Commands

```bash
pnpm start          # Development server with hot reload → dist/
pnpm run production # Production build → dist/
pnpm test           # Vitest (single pass), includes real Eleventy builds
pnpm run lint       # ESLint
pnpm run lint:fix   # ESLint with auto-fix
SITE_OFFLINE=1 pnpm run production  # Build without network: every external source is empty
```

To run a single test file: `pnpm exec vitest run tests/hobbies.test.js`

The output directory is passed as `--output=dist` in the package.json scripts, not in `eleventy.config.js`, so tests can build to a temporary directory. A bare `npx eleventy` writes to `_site/`.

## Architecture

### Source → Output Flow

11ty reads `src/` and writes to `dist/`. Templates are **Nunjucks** (`.njk`, `.html`, and Markdown pre-processed with Nunjucks). `src/src.11tydata.json` sets `lang: nl` and `layout: layouts/page.html` for every page; `robots.njk` and `sitemap.njk` set `layout: false`.

Pages: `index.njk` (NL home), `en/index.njk` (EN home), `werk.md`, `blog.njk`, `now.md`, `404.njk`. Blog posts are not in the repo: they come from the Substack feed at build time.

### Key Directories

- **`src/_lib/`** — Pure, tested helpers. `fetch-source.js` (the only network access: eleventy-fetch with a 5 s time-out, never throws, returns `null` on failure or when `SITE_OFFLINE=1`; cache in `SITE_CACHE_DIR`, default `.cache`), parsers `substack.js`, `letterboxd.js`, `readwise.js` (+ `xml.js`), `hobbies.js` (the hobby sentence, 60-day window), `dates.js` (Europe/Amsterdam formatting), `email.js` (entity-encoded mailto), `html.js`, `cssmin.js`.
- **`src/_data/`** — Build data. `substack.js`, `letterboxd.js` and `readwise.js` fetch and parse their source and return `[]` on any failure. `readwise.js` reads the token only from `process.env.READWISE_TOKEN`. `build.js` gives the build date, `i18n.json` the NL/EN interface texts, `site.json` the profiles and repo link.
- **`src/_includes/layouts/`** — `base.html` (head, CSP, Umami, baton, header, footer) and `page.html` (adds the `h1`).
- **`src/_includes/partials/`** — `signup.njk` (plain HTML form posting to Substack) and `post-list.njk` (`posts`, `archive`).
- **`src/_includes/css/site.css`** — The only stylesheet. Inlined in `<head>` through the `cssmin` filter (clean-css). No Sass, no CSS nesting.
- **`src/assets/fonts/`** — Self-hosted Libre Caslon Text (400, 400 italic, 700) with `OFL.txt`.

There is no client-side JavaScript except Umami.

### 11ty Configuration (`eleventy.config.js`)

- Filters: `cssmin`, `formatDate(lang, style)`, `entities`.
- Nunjucks globals: `hobbySentence({ book, film, lang, now })`, `emailLink(address)`.
- On WSL with the repo under `/mnt/`, the watcher uses polling (no inotify events there).

### Secrets

`READWISE_TOKEN` lives in `.env` locally (gitignored) and as a Netlify environment variable. It never goes into the repo, logs or output; `fetchSource` never logs headers.

### Deploy

`netlify.toml` sets the build command and the `dist` publish directory, the security headers, the old-domain redirects and the redirects for the four old blog posts. `.github/workflows/daily-build.yml` triggers a Netlify build hook (`NETLIFY_BUILD_HOOK` secret) every day at 04:15 UTC.

## ESLint Rules

Flat config (`eslint.config.js`): single quotes, semicolons required, unused variables error (except `_`-prefixed names).

## Claude Code Integraties

### MCP-servers (`.mcp.json`)

- **`repomix`** — vat de hele codebase samen in één call; gebruik voor brede contextvragen i.p.v. meerdere Glob/Read-rondjes
- **`fetch`** — haal documentatie (11ty, Nunjucks, Netlify) direct op zonder web search

### LSP

Gebruik de `LSP`-tool voor JS-navigatie (go-to-definition, referenties, diagnostics). Na elke edit: haal diagnostics op via LSP om type-fouten direct te vangen. Dit is ~50ms vs. grep (~45s).

### Hooks

- **PostToolUse Write/Edit** → `lint-on-edit.sh`: draait automatisch `eslint --fix` op gewijzigde `.js`-bestanden


## Design System

Light and dark follow `prefers-color-scheme`; there is no toggle.

| Token | Licht | Donker | Gebruik |
|-------|-------|--------|---------|
| `--paper` | `#f7f3ec` | `#1c1a17` | Achtergrond |
| `--ink` | `#2a2622` | `#ebe5da` | Koppen, tekst, links |
| `--muted` | `#5f574e` | `#b3aa99` | Hobbyzin, datums, metadata |
| `--rule` | `#d8cfc1` | `#38332c` | Scheidingslijnen |
| `--l1` (rood) | `#c4352c` | `#ff8077` | Estafettekleur 1 |
| `--l2` (geel/oker) | `#b07d00` | `#f2c14e` | Estafettekleur 2 |
| `--l3` (groen) | `#2a7d4f` | `#6fd39b` | Estafettekleur 3 |
| `--l4` (blauw) | `#2459b8` | `#8db4ff` | Estafettekleur 4 |

- De estafettekleuren zijn decoratief (onderstrepingen, streepjes, de balk bovenaan). Tekst is altijd `--ink` of `--muted`.
- **Typografie:** één lettertype, Libre Caslon Text, fallback `Georgia, serif`. Koppen bold, de sitenaam italic, datums en metadata italic op 0.875rem. Lopende tekst 1.0625rem, regelhoogte 1.75.
- **WCAG:** minimaal AA voor tekst (`tests/contrast.test.js` bewaakt `--ink` en `--muted` op `--paper`), focusindicatoren minstens 3:1. Geen tekst kleiner dan 14px.

## Tests

- `tests/build.test.js` — real Eleventy builds: offline (layout and every page) and online with a stubbed global `fetch` fed by `tests/fixtures/`.
- `tests/{substack,letterboxd,readwise,fetch-source,hobbies,dates,email,cssmin,contrast}.test.js` — the `_lib` helpers and the colour contrast.
- Tests live in `tests/`, not next to `_data/`, because Eleventy loads every JavaScript file in `_data/` as build data.
