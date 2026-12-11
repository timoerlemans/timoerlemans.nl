# tim.oerlemans.dev

De broncode van mijn persoonlijke website, gebouwd met [Eleventy](https://www.11ty.dev/) en gehost op Netlify.

## Ontwikkelen

Nodig: Node 24 of nieuwer en pnpm.

```bash
pnpm install
pnpm start          # ontwikkelserver met hot reload, schrijft naar dist/
pnpm run production # productiebuild naar dist/
pnpm test           # Vitest, inclusief echte Eleventy-builds
pnpm run lint       # ESLint
```

Onder WSL met de repo op een Windows-schijf (`/mnt/c/...`) gebruikt de watcher polling, omdat daar geen bestandsevents doorkomen. Herlaadt de pagina toch niet, start dan met `CHOKIDAR_USEPOLLING=1 pnpm start`.

## Externe bronnen

Bij elke build haalt de site de posts van Substack, de films van Letterboxd en de boeken van Readwise op. Als een bron niet antwoordt, bouwt de site gewoon door met een korte melding op die plek.

Voor Readwise is een token nodig. Zet het lokaal in een `.env`-bestand (dat staat in `.gitignore`) en in productie als Netlify-omgevingsvariabele:

```
READWISE_TOKEN=...
```

Bouwen zonder netwerk, bijvoorbeeld in de trein:

```bash
SITE_OFFLINE=1 pnpm run production
```

## Deploy

Netlify bouwt bij elke push naar `main`. Een GitHub Action (`.github/workflows/daily-build.yml`) start daarnaast elke ochtend een build via een Netlify-buildhook, zodat de lijsten actueel blijven. De hook staat als secret `NETLIFY_BUILD_HOOK` in GitHub.

Let op: GitHub zet een geplande workflow automatisch uit als de repo 60 dagen geen activiteit heeft. Staan de lijsten op de site stil, kijk dan in GitHub onder Actions → Dagelijkse build en klik op "Enable workflow".
