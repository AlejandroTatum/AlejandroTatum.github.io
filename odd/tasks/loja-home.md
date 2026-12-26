# Loja home

The home page becomes the motion page chosen by the user: fusion B, "El cuarto" over one day in Loja.
Source: `../landing-motion-flow/tmp/portafolio/5-fusion-loja/` (it runs the modules of `../4-fusion/`). Its spec and history: `../landing-motion-flow/odd/tasks/portfolio-proposals.md`.

## Specs

- S1 "dale pasalo a mi protafolio". The page at `/` is fusion B exactly as approved: same scenes, copy, order, motion, layout and landscape. A port, not a redesign.
- S2 It lives in this project's own way: Next static export, `pnpm build`, dependencies from the lockfile, no CDN, no import map, no path outside the repo. Headings, copy and links are in the exported HTML, before any script. `room.bin.gz` already exists in `public/`: one copy only.
- S3 One page, one ground: only what B uses comes over. No fusion A ground, no `.qa`, no unused assets, no second three.js copy.
- S4 Nothing is lost: the current home (rose desktop, English and Spanish) stays reachable, unchanged, at `/escritorio`, with `noindex` and the canonical pointing to `/`. `/pixel` stays as it is. The new page does not load the code, styles or fonts of the old one, nor the other way round.
- S5 Facts, links, email and status come from the constants and data that already exist here where they match the approved copy; the approved wording does not change.
- S6 Quality: 13 sizes without a word cut or covered on the first and last screens; no console errors; no horizontal overflow; Tab reaches the 10 links; reduced motion shows designed stills with all the content; without WebGL or with a failed download the page is still readable, with its links; rendering stops when nothing changes or the tab is hidden; leaving and coming back to the route leaves no listener or loop behind.
- S7 Sharing: title, description, theme colour and `public/og.png` (1200x630, a capture of the new first screen) match the new page.
- S8 No identifiable people, no personal data. Third-party fonts only with a licence that allows self-hosting, with that licence noted as the repo does for Iosevka.

## Tasks

- [x] T1 S1-S3 S5 S6 the page at `/`
- [x] T2 S4 the previous home at `/escritorio`
- [x] T3 S7 S8 metadata, sharing image, licences, README and PRODUCT.md
- [ ] T4 S1 S6 parent review, then the user decides on push and release

## Log

- L1 (user, 2026-12-26): "dale pasalo a mi protafolio", after the offer: "La haría en una rama aparte, para que la veas funcionando ahí antes de publicar nada."
- L2 (decision): branch `feat/loja-home`. A push to `main` deploys, so nothing goes to `main` and nothing is pushed until the user says so.
- L3 (open): the new page is only in Spanish; the previous one is in English and Spanish. The user decides whether the new one gets English.
- L4 (parent, 2026-12-26): the route is `/escritorio`, without the last slash. The export writes `escritorio.html`, so GitHub Pages answers 404 to `/escritorio/`, as it already does to `/pixel/`; `trailingSlash` would change the addresses that exist, so next.config.ts stays as it is.
- L5 (decision): `(loja)` and `(desktop)` are route groups with root layouts of their own. Going from one to the other loads a page, so neither gets the styles, fonts or code of the other. The `>_` button of `/pixel` now goes to `/escritorio`: it opens the desktop, as its label says.
- L6 (finding): the build joins `font-stretch` in percentages into the `font` shorthand, which is not valid CSS, and the rule is lost. In `screens.css` the ASO titles use the long properties for that.
- L (parent, 2026-12-26): Switzer cannot be passed on in a public repository. Replaced by Instrument Sans (OFL), already on the page, and taken out of the branch history before any push. Lint, 8 tests and build pass on the rewritten branch.
- L (parent, 2026-12-26): reviewed the export at 1440x900 and 390x664 along the whole page, and the Cata Club panel against the prototype after the font change: nothing cut, same motion. Native assess: medium, review not due. Waits for the user: look, English (L3), then push and release.
- L (user, 2026-12-26): "que tal si me das una version de la nueva pero con la paleta de colores de mi escritorio, y enfocados mas a un modo noche". Built on `feat/loja-noche`, over `feat/loja-home`: Rosé Pine (his PC theme), one night from 20:15 to 05:48. Only colours and hours change; the recreated interfaces keep the colours of the real systems. `og.png` still shows the day: take it again if the night is chosen.
- L (user, 2026-12-26): "noche, agregale ingles y publicas como esta". English at `/en` (own root layout, `lang`, canonical, hreflang and `og-en.png`), same components, copy in `src/components/loja/copy.ts`; a button goes from one language to the other. The recreated interfaces stay in Spanish, as the real systems are, and the note says so. "VOLUMEN" in Jarvis was unreadable at night: fixed. Words cut or covered: 0 in 13 sizes in both languages. Delivery: the whole branch in one push to `main`, as the user asked.
