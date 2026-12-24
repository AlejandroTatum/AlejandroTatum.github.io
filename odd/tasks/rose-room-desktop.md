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
- S9 "mejora el hero, la tpigrafiua del principio no me encanta, mas animaciones, sobre todo la primera impresion, mejora eso": a new display face for the name and a real opening: the room starts dark and lights up, then the desktop tiles itself around it.
  - One opening per session, skipped by any input; never under reduced motion, without JS, or on a language switch. Lights come on once and never blink.
- S10 "trabaja un poco mas el dormitorio, la base ya esta bien, pero mejora pequeños detalles": same room, same layout and same things; only small details are refined or added.
- S11 "y luego actualizas el perfil de git": the GitHub profile README follows the new look of the hero.

## Tasks

- T1 S4 S5 S6 S7 projects data, ordered featured cards, commands, previews — worker — commit: a0bcc8c
- T2 S1 S3 S7 original pixel room renderer and component — worker — commit: a923b3a
- T3 S1 S2 S3 S7 desktop shell: tokens, fonts, bar, tiled workspaces, overview, hero — inline — commit: d7a575c, f0fdc90
- T4 S7 browser verification (desktop, mobile, reduced motion, keyboard) and PRODUCT.md update — inline — commit: f0fdc90, 07c2903
- T5 S8 profile README regeneration in ../AlejandroTatum — inline — commit: ea1c99f (profile repo)
- T6 S9 hero type and opening — inline — commit: 0a0a584
- T7 S10 room details in Blender — worker — commit: bad5470
- T8 S11 profile README — inline, after T6 and T7 — commit: 382faa8 (profile repo)

## Resume here (paused 2026-12-24)

- State: v2 proposal finished on LOCAL branch feat/living-room in this repository and in ../AlejandroTatum. Nothing pushed. The live site is still v1.
- Next: the user looks at the proposal and says "publish" or asks for changes. Before publishing they should confirm the three offers in ContactSection.tsx and the commit counts in AboutSection.tsx.
- To publish, once approved: merge feat/living-room into main here and push, wait for the Pages run, run the checks against the live site, then merge and push the profile repository.
- Preview: `pnpm build`, then serve `out/` on port 4180.
- Checks: `.atl/browser-checks/` (git-ignored, this machine only). `node check.mjs` with the server on 4180, or `BASE=https://alejandrotatum.github.io node check.mjs`. The scripts write to /tmp/pf, so create it first.
- Native review: assessed medium risk, not due, not started. The user may still ask for one.
- Open: yololab.streamlit.app crashes on start; its demo link stays out until its repository is fixed.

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
- L12 (evidence, 2026-12-24): the hero clipped its text on short screens (1366x768 laptops). Reproduced with a failing check, fixed, 180 of 180 checks pass. LibreWolf renders the page, the overview and the night view the same. Native review assessed: medium risk, not due.
- L13 (evidence, 2026-12-24): portfolio published at 07c2903 (Pages run 51516717422); 180 of 180 checks pass against the live site. Profile README published; its 7 images load on github.com/AlejandroTatum. Open for the user: the hosted YOLO Lab demo needs a fix in its own repository before its link comes back.
- L14 (user, 2026-12-24): "aun falta mejorar mucho, lo veo muy simplon, en animaciones, hay que mejorar ese escritorio en general, el pinguino muy flojo y hay que fijarse en cada uno de ellos, en jarvis podrias tomar captura, no poner solo texto, tambien veo como que muy amonontonada la info, corrige y mejora eso, y me traes una propuesta real de las dos coass". Work continues on feat/living-room as a proposal for the portfolio and the profile README. Nothing is published until the user approves it.
- L15 (user, 2026-12-24): "hazlos en blender aunque sea, pero que suemn el mismo estilo, asi el pinguino de ahora el gato y eso se ve muy feio". The room and its characters are modelled in Blender and exported as a palette-indexed G-buffer, so the site keeps relighting them live.
- L16 (evidence, 2026-12-24): proposal on feat/living-room (both repositories), not pushed. Blender room baked to 262 KB, about 8 ms per frame at 30 fps on this PC, fewer frames on slower ones. Jarvis shows its real terminal interface with a sample conversation against test servers.
- L17 (user, 2026-12-24, with four captures: sobre-mi, proyectos, terminal, contacto): "[Image #1]  mejora esa parte esta muy basica, tambien actualiza el stacks segun mis proyectos vi por ejemplo que uso sdd con gentle ia, cuando ya nad que ver. uso odd, con gentle shell y todo eso [Image #2]  aca mejora la navegabilidad, que en celu se mueva por tactil y aca en pc con flechitas, ademas los titutos de los proyectos dales mas vida, estan muy simples [Image #3]  aca en vez de una foto pon un pinguino y la tipografia esta muy plano como para eso. [Image #4]  esta aprte tiene que vender, aca no vendes nada parece un recuadro sdin nada, el pinguino en blender no me gusto, la raqueta de tenis tampcoo, la luz hazla un poco mas elgante y sobria para recorrer y trabaja un poco mas sobre el fondo". Still a proposal: not published until approved.
- L18 (user, 2026-12-24): "pon al pinguino viendo por la ventana mejor".
- L19 (evidence, 2026-12-24): L17 and L18 done on feat/living-room, still a local proposal. 223 checks pass, with real touch swipes, mouse drag, side arrows and the mail the contact form writes.
- L20 (user, 2026-12-24): "continuamos en otra sesion".
- L21 (user, 2026-12-24): "continua, mejora el hero, la tpigrafiua del principio no me encanta, mas animaciones, sobre todo la primera impresion, mejora eso, trabaja un poco mas el dormitorio, la base ya esta bien, pero mejora pequeños detalles". Then: "y luego actualizas el perfil de git".
- L22 (decision): the name moves from IosevkaTerm Light to Jersey 25, a pixel face from the same world as the room. The room's lamp, bulbs and monitors can now start from dark (`Mood.lamp`, `bulbs`, `screens` in scene.ts).
- L23 (evidence, 2026-12-24): T6-T8 done as local commits, not pushed. 243 of 243 browser checks pass, including the opening on first visit, skipped, repeated, without the room file, in English, on a phone and under reduced motion. LibreWolf shows the opening and the hero the same. Room file 270 KB, about 7.5 ms per frame.
