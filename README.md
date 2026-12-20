# Massimo e Roberto

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Lavagna interattiva

La lavagna è disponibile nella rotta `/lavagna` ed è isolata nel pacchetto riutilizzabile [`packages/lavagna`](packages/lavagna/README.md), utilizzabile anche come app standalone o in modalità 2 utenti. Avvio del sito: `npm run dev`; dev/build della sola lavagna standalone: `npm run lavagna:dev` e `npm run lavagna:build`. Per architettura, funzioni e limiti di PiP/trasparenza vedere il README del pacchetto.

## Customize configuration

See [Vite Configuration Reference](https://vitejs.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
# base
