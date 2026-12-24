# Alejandro Padilla Portfolio

Personal portfolio built with Next.js, TypeScript and Tailwind CSS.

It presents Alejandro Padilla's software, automation and AI-agent capabilities through a bilingual public site and links to verifiable project work.

## Features

- Home as a tiled desktop: workspaces, window focus, an overview (`o`) and a guest shell
- A room modelled in Blender and relit live by the pointer, where every project has its own thing to touch
- Alternative pastel pixel-art site at `/pixel`
- English and Spanish, keyboard friendly, respects reduced motion
- GitHub Pages deployment

## Tech Stack

- Next.js
- TypeScript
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

## The room

`scripts/room/` models it with Blender's Python API and bakes `public/room.bin.gz`: per pixel, the palette ink, the
surface direction, the depth and the permanent light. `src/components/proto/room/` relights that file in the browser.

```bash
pnpm room   # needs Blender 4.5+; add a path ending in .blend after the output to save the scene too
```

The landscape behind the windows comes from `python3 scripts/wallpaper/paint.py public/wallpaper` (numpy and Pillow).

## Status

Actively maintained personal portfolio deployed through GitHub Pages.
