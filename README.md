# limeeBox — Strumenti Didattici

Sito di giochi, schede e strumenti didattici per la scuola primaria.

**Sito online:** https://limeebox.pages.dev

## Sviluppo

```sh
npm install --legacy-peer-deps
npm run dev
```

### Comandi utili

```sh
npm run type-check
npm run lint:check
npm run build
```

## Lavagna interattiva

La lavagna è disponibile nella rotta `/lavagna` ed è isolata nel pacchetto riutilizzabile [`packages/lavagna`](packages/lavagna/README.md), utilizzabile anche come app standalone o in modalità 2 utenti. Avvio del sito: `npm run dev`; dev/build della sola lavagna standalone: `npm run lavagna:dev` e `npm run lavagna:build`. Per architettura, funzioni e limiti di PiP/trasparenza vedere il README del pacchetto.

## Deploy su Cloudflare Pages

Il progetto Cloudflare Pages si chiama `limeebox` e pubblica la cartella `dist/`. La configurazione è in `wrangler.toml`, mentre `public/_redirects` gestisce il fallback SPA per tutte le rotte del sito.

Il workflow `.github/workflows/deploy-pages.yml` esegue type-check, build e deploy a ogni push su `main` quando sono configurati i secret del repository:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Senza i secret il workflow resta verde e salta il deploy. Pubblicazione manuale:

```sh
npm run build
npx wrangler pages project create limeebox --production-branch=main
npx wrangler pages deploy dist --project-name=limeebox --branch=main
```

Se colleghi il repository dalla dashboard Cloudflare, usa:

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Produzione:** branch `main`
- **Node:** 22 (`.node-version`)
