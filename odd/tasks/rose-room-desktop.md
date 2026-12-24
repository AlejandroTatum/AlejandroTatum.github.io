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
- T2 S1 S3 S7 original pixel room renderer and component — worker — commit: pending
- T3 S1 S2 S3 S7 desktop shell: tokens, fonts, bar, tiled workspaces, overview, hero — commit: pending
- T4 S7 browser verification (desktop, mobile, reduced motion, keyboard) and PRODUCT.md update — commit: pending
- T5 S8 profile README regeneration in ../AlejandroTatum — commit: pending

## Log

- L1 (user, 2026-12-23): "quiero mejorar primero mi protfaolio y leugo mi profile de git, o al reves, usando el estilo que tengo ahora en la pc, haciendo el portafolio mas wow, y ordenadno los nuevos proeyctos que tengo"
- L2 (user): concept → "Tu escritorio niri, vivo (recomendada)". Projects allowed → "Van Gogh Gallery, Jarvis ESP32" (ASO Computación was stated as included). Cata Club photo → "Cambiarla por una captura sin personas".
- L3 (decision): portfolio first, because the README generator reads images from the portfolio and duplicates its palette.
- L4 (evidence): repos aso-computacion-landing, aso-computacion-admin and jarvis-esp32 are public; academic-report-flow is private. van-gogh, aso, cataclub and horno URLs returned 200.
