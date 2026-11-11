# StarFolio

A portfolio that guides you through the stars.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

```sh
npm install
npm run dev
```

## Checks

```sh
npm run lint
npm run build
```

## GitHub Pages

This repository is deployed as a project site at
`https://ahobon.github.io/StarFolio/`. Build assets use that base path, and
application routes use a URL hash so GitHub Pages does not need SPA fallback
rewrites. Open the home page at `https://ahobon.github.io/StarFolio/#/home`;
routes such as `/home` without the hash are not GitHub Pages paths.

To publish the latest build to the `gh-pages` branch:

```sh
npm run deploy
```

In the repository's GitHub Pages settings, select `gh-pages` as the deployment
branch and `/` as the folder.

## Project structure

- `src/views/`: Vue pages rendered by the router.
- `src/game/scenes/`: Phaser scenes; `GalacticHomeScene` is launched from `HomePage.vue`.
- `src/game/components/`: reusable Phaser interface components.
- `src/models/`: portfolio and planet data models.
- `src/router/`: Vue Router routes.
- `src/assets/`: imported game art and audio; `public/planets/` contains images loaded by URL.

The Phaser game is configured in `src/game/GameConfig.ts`.
