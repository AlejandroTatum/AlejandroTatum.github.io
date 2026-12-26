# Alejandro Padilla Portfolio

Personal portfolio built with Next.js, TypeScript and Tailwind CSS.

It presents Alejandro Padilla's software, automation and AI-agent capabilities and links to verifiable project work.

## Features

- Home (`/`): one day in Loja told with the scroll. His room comes apart and each project's object turns into its screen
- The previous home at `/escritorio`, a tiled desktop: workspaces, window focus, an overview (`o`) and a guest shell
- A room modelled in Blender and relit live by the pointer on the desktop, where every project has its own thing to touch
- Alternative pastel pixel-art site at `/pixel`
- Spanish at `/`, English and Spanish at `/escritorio` and `/pixel`; keyboard friendly, respects reduced motion
- GitHub Pages deployment

## Tech Stack

- Next.js
- TypeScript
- three.js
- Tailwind CSS
- GitHub Actions
- GitHub Pages

## Local development

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
```

## The home

`src/app/(loja)/` (Spanish, `/`) and `src/app/(loja-en)/` (English, `/en`) send the headings, the copy (`src/components/loja/copy.ts`) and the links. `src/components/loja/engine/` lays the scenes over them: one
value, the scroll in screens, decides every pose (`main.js`), and the landscape changes with the hour (`palettes.js`).
Without scripts or WebGL, or if a download fails, the page stays as text and links. With reduced motion it is a set of stills.

`(loja)` and `(desktop)` have root layouts of their own, so neither loads the styles or the fonts of the other.

The pictures and fonts of the recreated screens are in `public/loja/`. The licences of the fonts are beside them:
`LICENSE-OFL.txt`.

## The room

`scripts/room/` models it with Blender's Python API and bakes `public/room.bin.gz`: per pixel, the palette ink, the
surface direction, the depth and the permanent light. `src/components/proto/room/` relights that file in the browser, and
the home cuts it into whole pieces.

```bash
pnpm room   # needs Blender 4.5+; add a path ending in .blend after the output to save the scene too
```

The landscape of both homes comes from `python3 scripts/wallpaper/paint.py public/wallpaper` (numpy and Pillow).

## Status

Actively maintained personal portfolio deployed through GitHub Pages.
