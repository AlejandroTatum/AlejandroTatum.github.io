# PRODUCT.md — Alejandro Padilla Portfolio

## What this is

Personal portfolio of Alejandro Padilla: full-stack developer (Python/FastAPI, TypeScript/Next.js) and CS student at Universidad Nacional de Loja, Ecuador, with applied AI as a working capability (LLM automation, agent workflows, YOLO computer vision). The home is in Spanish; `/escritorio` and `/pixel` are bilingual EN/ES. Statically deployed on GitHub Pages.

## Audience and scene

Hiring teams and small clients looking for a part-time / contract full-stack or automation developer, remote with US-timezone overlap. They arrive from a GitHub profile, a CV link, or a referral, skim for 1–3 minutes on desktop or phone, and need: who he is, what he can build, verifiable proof, and a contact path.

## Job to be done (Experience + Persuade)

- Let the visitor judge skill from the artifact itself: the portfolio should demonstrate craft, not claim it.
- Present real, verifiable project evidence (live demos, public repos) — production work and academic work clearly separated.
- Convert: clear path to email / GitHub / LinkedIn.

## Product truth that must never drift

- All projects, links, emails and claims come from `src/data/projects.ts`, `src/lib/constants.ts` and `src/lib/i18n.ts`. Never invent metrics, percentages, clients or capabilities.
- Contact: alejandro.padilla@unl.edu.ec · github.com/AlejandroTatum · LinkedIn.
- Bilingual EN/ES is a feature (EN B1 / ES native) and must survive any redesign. The home is `/` in Spanish and `/en` in English, with a button between them; `/escritorio` and `/pixel` switch in place.

## Constraints

- Static export (GitHub Pages): no server, self-hosted fonts at build time.
- Three worlds, one site. `/` is one night in Loja told with the scroll, in the Rosé Pine of his PC, in Anybody and flat pixel landscapes. `/escritorio` was the home before: Alejandro's own niri desktop (the "Rosé Room" system: Rosé Pine palette, Jersey 25 for his name, IosevkaTerm for the terminal and headings, Atkinson Hyperlegible Next for reading). `/pixel` keeps the light pastel pixel-art identity (Press Start 2P accents, hard ink shadows). None may leak styles into another: the home has its own root layout. `/escritorio` is out of search results, with `/` as its canonical.
- On the home each scene has an hour, from 20:15 to the first light, and the night never goes back. Its copy (`src/components/loja/copy.ts`) was approved line by line in Spanish: change it only with Alejandro. The headings, the copy and the links are in the HTML before any script.
- The home's screens are recreated from each project's own code, with sample data, and say so.
- On the desktop, sections are workspaces 0-5 made of tiled windows. Rose marks focus and active state only, gold is light, iris is the decorative accent. One window holds the focus ring at a time.
- The overview (`o`, bar button, palette or shell `overview`) zooms out the real sections, never copies or screenshots of them.
- The first visit of a session opens in the dark: a command, the room alone in the night, its lights, then the tiling (`opening.ts`). Once per session, any input skips it, and never under reduced motion.
- The room is modelled in Blender (`scripts/room/`, baked with `pnpm room`) and relit live. Each featured project owns a thing in it: trophy, cheesecake, pennant, painting, voice puck, cat. A new featured project needs one too.
- The penguin is Alejandro's own terminal mascot (`scripts/room/penguin/`). He watches the night from the room's window, turns round when pointed at, and greets in the shell with the mood of the hour in Loja.
- The stack lists what his repositories depend on today, and how he works: ODD in Gentle Shell. Each featured project's `uses` ties it to the stack.
- Commit counts in the about workspace are his own commits, counted on 2026-12-24. Count again before changing them.
- Contact sells with proof: every offer points to a live project. No testimonials, response times or prices that he has not given.
- The landscape behind the windows is painted by `scripts/wallpaper/paint.py` and follows the scroll from the sky to Loja's city gate. The PC wallpaper is third-party art and is never published.
- One thing at a time: projects are columns, the stack opens one branch, long descriptions wait behind "more about it".
- No preview shows identifiable people or personal data. A project's status says what is true today: a demo that is down is not listed as live.
- `public/og.png` is a 1200x630 capture of the home's first screen, and every route shares it but `/en`, which has `og-en.png`. Take them again when that screen changes.
- `/work` (Spanish) and `/en/work` (English) say "Digitalizo negocios": landings and the systems behind them. Each landing fills the screen in its own colour and runs, slowly, in a recording of the real page. Very little text, nothing technical; the Cata Club system waits behind a button, with sample data. No faces in a recording: the photos of cataclub.com are replaced while it is recorded. Copy in `src/components/work/copy.ts`; its own root layout.
- Stack: Next.js, TypeScript, Tailwind v4, GSAP, Lenis, canvas, and three.js on the home. Respect `prefers-reduced-motion`.

## Brand commitments

- Pixel-art assets (portrait, project illustrations) are original identity material and may cross between modes.
- Voice: direct, technical, honest about status (e.g. "free tier, first load may take a few seconds").
