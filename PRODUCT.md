# PRODUCT.md — Alejandro Padilla Portfolio

## What this is

Personal portfolio of Alejandro Padilla: full-stack developer (Python/FastAPI, TypeScript/Next.js) and CS student at Universidad Nacional de Loja, Ecuador, with applied AI as a working capability (LLM automation, agent workflows, YOLO computer vision). Bilingual EN/ES, statically deployed on GitHub Pages.

## Audience and scene

Hiring teams and small clients looking for a part-time / contract full-stack or automation developer, remote with US-timezone overlap. They arrive from a GitHub profile, a CV link, or a referral, skim for 1–3 minutes on desktop or phone, and need: who he is, what he can build, verifiable proof, and a contact path.

## Job to be done (Experience + Persuade)

- Let the visitor judge skill from the artifact itself: the portfolio should demonstrate craft, not claim it.
- Present real, verifiable project evidence (live demos, public repos) — production work and academic work clearly separated.
- Convert: clear path to email / GitHub / LinkedIn.

## Product truth that must never drift

- All projects, links, emails and claims come from `src/data/projects.ts`, `src/lib/constants.ts` and `src/lib/i18n.ts`. Never invent metrics, percentages, clients or capabilities.
- Contact: alejandro.padilla@unl.edu.ec · github.com/AlejandroTatum · LinkedIn.
- Bilingual EN/ES is a feature (EN B1 / ES native) and must survive any redesign.

## Constraints

- Static export (GitHub Pages): no server, self-hosted fonts at build time.
- Two worlds, one site. `/` is Alejandro's own niri desktop (the "Rosé Room" system: Rosé Pine palette, IosevkaTerm for the terminal and headings, Atkinson Hyperlegible Next for reading). `/pixel` keeps the light pastel pixel-art identity (Press Start 2P accents, hard ink shadows). Neither may leak styles into the other.
- On the desktop, sections are workspaces 0-5 made of tiled windows. Rose marks focus and active state only, gold is light, iris is the decorative accent. One window holds the focus ring at a time.
- The overview (`o`, bar button, palette or shell `overview`) zooms out the real sections, never copies or screenshots of them.
- The room is modelled in Blender (`scripts/room/`, baked with `pnpm room`) and relit live. Each featured project owns a thing in it: paddle, baker penguin, pennant, painting, voice puck, cat. A new featured project needs one too.
- The night behind the windows is drawn in code and follows the scroll from the sky to the town. The PC wallpaper is third-party art and is never published.
- One thing at a time: projects are columns, the stack opens one branch, long descriptions wait behind "more about it".
- No preview shows identifiable people or personal data. A project's status says what is true today: a demo that is down is not listed as live.
- `public/og.png` is a 1200x630 capture of the first workspace. Take it again when the hero changes.
- Stack: Next.js, TypeScript, Tailwind v4, GSAP, Lenis, canvas. Respect `prefers-reduced-motion`.

## Brand commitments

- Pixel-art assets (portrait, project illustrations) are original identity material and may cross between modes.
- Voice: direct, technical, honest about status (e.g. "free tier, first load may take a few seconds").
