# Feature: Rosé Room desktop

Turn the terminal portfolio into Alejandro's living niri desktop, with the new projects ordered, then carry the look to the GitHub profile README.
Branch: feat/rose-room-desktop (from origin/main 6882b1f). Profile repo: ../AlejandroTatum.
Visual source of truth: ~/dotfiles/design/system.md (read-only).

## Specs

- S1 "usando el estilo que tengo ahora en la pc": colors, type, radius, gap and motion follow the PC system.
  - base `#191724`, mantle `#1f1d2e`, surface `#26233a`, overlay `#403d52`, text `#e0def4`, muted `#908caa`, rose `#ebbcba`, iris `#c4a7e7`, foam `#9ccfd8`, gold `#f6c177`, love `#eb6f92`, pine `#31748f` (never text).
  - Rose means focus/active only. Gold means light, never a large fill. Text on rose uses base. Selection is overlay + text.
  - IosevkaTerm for terminal/code/clock/headings, Atkinson Hyperlegible Next for reading text. Both self-hosted at build time.
  - Radius 8px, pills 999px, gap 8px, hairline 1px overlay, ring 2px rose focused / 2px overlay idle, no window shadows.
  - Motion about 100ms ease-out-cubic for windows, critically damped, no overshoot. Decorative light is slow and never blinks.
- S2 "haciendo el portafolio mas wow", user chose "Tu escritorio niri, vivo": "barra con islas, ventanas en mosaico y overview con zoom".
  - Top bar with pill islands: launcher + workspaces 0-5, clock (Loja), language + controls.
  - Sections are workspaces made of tiled windows; the window under the pointer or holding focus gets the rose ring.
  - Overview: "todas las secciones se alejan como workspaces y saltás a una". Opened by a bar button, the `o` key, the palette and the shell.
- S3 "cuarto pixel art con luz que sigue al cursor": the hero has an ORIGINAL pixel-art room drawn in code. Never copy or embed the PC wallpaper (third-party art).
- S4 "ordenadno los nuevos proeyctos que tengo". Featured, in this order: cataclub, El Horno del Pingüino, ASO Computación (public site + admin panel), Van Gogh Gallery, Jarvis ESP32, YOLO Complexity Lab. The rest go to the archive.
  - The order comes from the data, not from titles hardcoded in the section.
  - Not published: Golden Club, KadCoding projects, motion-engine.
  - Jarvis is team work (repo Jaimewww/jarvis-esp32). Its README states there is no firmware and STT/agent/TTS return test doubles, so the copy must say it is in development.
  - Van Gogh Gallery is a preview in development, not a live client site.
- S5 The Cata Club preview is replaced by "una captura sin personas". No new preview shows identifiable people or personal data.
- S6 academic-report-flow is private now; the entry becomes the public academic-report-kit with a working link.
- S7 Existing behavior survives: EN/ES parity and ?lang=, shell commands, palette, hotkeys 0-5 j/k gg G ? ⌘K, /pixel route, overdrive, reduced motion, static export, no invented claims (PRODUCT.md).
- S8 Afterwards the GitHub profile README takes the same palette, fonts and project order from its generator script.

## Tasks

- T1 S4 S5 S6 S7 projects data, ordered featured cards, commands, previews — worker — commit: a0bcc8c
- T2 S1 S3 S7 original pixel room renderer and component — worker — commit: a923b3a
- T3 S1 S2 S3 S7 desktop shell: tokens, fonts, bar, tiled workspaces, overview, hero — commit: pending
- T4 S7 browser verification (desktop, mobile, reduced motion, keyboard) and PRODUCT.md update — commit: pending
- T5 S8 profile README regeneration in ../AlejandroTatum — commit: pending

## Pending work, in this order

Resume at T3. Do not start T4 or T5 before the previous one is verified.

1. **T3 desktop shell** (no code written yet). Surfaces: src/app/{layout,page}.tsx, src/app/terminal.css, src/components/proto/*, SmoothScrollProvider.tsx, public/previews/yololab*.png.
   - Tokens by role: `--trose` is used decoratively today; move prompts, titles and tags to iris/foam/muted. Replace hardcoded hexes in TSX, the page.tsx body color and themeColor.
   - Fonts: next/font/local from src/app/fonts (IosevkaTerm 300/400/600/700, includes U+F303 arch and U+F0EC0 penguin) and Atkinson_Hyperlegible_Next from next/font/google. /pixel must look unchanged.
   - Bar: floating pill islands, 8px margins. Left launcher (palette) and workspaces 0-5, center Loja clock, right overview, en/es, CRT, fullscreen, close. The active pill slides with a short cursor-smear stretch. Drop the bottom status bar.
   - Tiling: 8px gaps, about 1400px wide, no traffic-light dots, one focused window at a time (pointer or :focus-within), open 0.94 to 1 in about 100ms. The first 1440x900 view shows identity, CTAs and the whole PixelRoom, which is the largest object. The portrait moves to about. Client-live projects are the large tiles.
   - Overview: real sections zoom out (GSAP FLIP) into a 3x2 grid (2x3 mobile). Entries: `o`, bar button, palette, shell `overview`. Arrows/hjkl, Enter, digits or click choose; Escape or `o` returns. Focus trap, inert content, locked scroll, unrevealed sections shown, no transform left after closing, instant under reduced motion. Typing `o` in the shell input must not open it.
   - CRT off by default (toggle kept), overdrive kept with AA contrast, boot restyled as a short session start, shortcuts/help document the overview.
   - Retake the yololab preview without people (it shows a recognizable person) and fix the Van Gogh title that truncates "preview".
2. **T4 verification**: 1440x900, 1920x1080, 768x1024, 390x844, ES/EN, reduced motion, keyboard. Re-measure PixelRoom frame time on an idle machine (3.3-5.0 ms mean under load, target 3), its one-time build cost on load (100-360 ms under load) and touch light. Best crispness at integer widths (320, 640, 960). Update the stale parts of PRODUCT.md. Then assess the review candidate.
3. **Show the user the result; publish only with their approval.** Confirm the Van Gogh artist accepts the public link (page is noindex today); otherwise remove the link.
4. **T5 profile README** in ../AlejandroTatum (scripts/build_readme_assets.py has its own palette copy and reads portfolio images). Preview, approval, push.

## Log

- L1 (user, 2026-12-23): "quiero mejorar primero mi protfaolio y leugo mi profile de git, o al reves, usando el estilo que tengo ahora en la pc, haciendo el portafolio mas wow, y ordenadno los nuevos proeyctos que tengo"
- L2 (user): concept → "Tu escritorio niri, vivo (recomendada)". Projects allowed → "Van Gogh Gallery, Jarvis ESP32" (ASO Computación was stated as included). Cata Club photo → "Cambiarla por una captura sin personas".
- L3 (decision): portfolio first, because the README generator reads images from the portfolio and duplicates its palette.
- L4 (evidence): repos aso-computacion-landing, aso-computacion-admin and jarvis-esp32 are public; academic-report-flow is private. van-gogh, aso, cataclub and horno URLs returned 200.
- L5 (user, 2026-12-23): "frena, e inicio una sesion nueva pero, queda registrado ese orden". The T3 worker was cancelled before it changed any file. Nothing pushed.
- L6 (evidence): committed branch assessed against origin/main: medium risk, native review not due.
- L7 (user, 2026-12-23): "quiero que continues, pero que te dejhes una lista de trabajo lo suficientemente coherente y adaptativa para trabajar toda la noche, probar, revisar, verioficar, mejorar efectos, automejorar sui hace falta". Work resumes at T3 inline. After T4, up to three improvement rounds (critique the captures, fix, verify again). T5 is prepared locally. Nothing is pushed without approval.
- L8 (user, 2026-12-23): "y si sube la de vangoh como esta ahora y tienes mi aprobacion para desplegar el resultado final luego de muchisimas mejoras que veas, confio en ti". Publishing is approved once T3, T4 and the improvement rounds are verified. The Van Gogh link and copy go out as they are.
- L9 (evidence, 2026-12-24): T3 verified in Chromium: 152 checks over 8 viewport sizes, ES/EN, both motion settings, keyboard, touch, no-JS, contrast in both palettes and /pixel anchors equal to the live site. The browser here is capped at 30 Hz; the overview holds every frame. PixelRoom costs 3.2 ms per frame with the pointer moving; load LCP 0.2 s locally.
- L10 (evidence, 2026-12-24): yololab.streamlit.app crashes on start (ImportError: cv2, Python 3.14). The entry lost its demo link and its "live demo" status; its preview is the benchmark capture published in its own repository.
- L11 (decision): additions beyond the brief, under L8: objects in the room link to workspaces, a night view behind contact, a Loja clock with the visitor's offset, neofetch as the shell's first output, and a share image.
