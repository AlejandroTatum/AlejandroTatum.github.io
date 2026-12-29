# Work page

A sober page at `/work` (Spanish) and `/en/work` (English) for hiring teams. The animated home stays as it is.
Branch `feat/work-page`. A push to `main` deploys: nothing is pushed until the user says so.

## Specs

- S1 "iria con cata, el horno, y van gogh, y seria una puestop mas sobria /work". Three cases, in that order.
- S2 "la veo muy simple y mucho texto [...] el portafolio seria para un trabajo para aldings entonces tan técnico no conviene": it shows landings running, with very little text and nothing technical. Replaces design B.
- S3 "usa la skill de ladings para llevarlo acaboi": real material, one signature motion.
- S4 "de cataclub mostar el sistema si es que el usuario quiere verlo": its modules are behind a button.
- S5 Every claim is proved by a repository. No real personal data in a capture.
- S6 CV (PDF) says the same as the page.

## Tasks

- [x] T1 S1-S3 S5 the page in both languages
- [x] T2 S4 S5 captures
- [x] T3 S6 CV
- [x] T4 final look, build, lint, tests

## Log

- L1 (user, 2026-12-29): "vamos con b, y usa la skill de ladings para llevarlo acaboi, tambien saca caps nuevas del los programas y de cataclub los modulos y lading no una cap toda random"
- L2 (decision): one motion, the Cata Club screens stacking as sheets with sticky position, no script. Pinned scenes were left out: a hiring team skims.
- L3 (fact): the fix for the double cash charge (cata_club ebbfd601) is on a local branch, not in production. The page says so.
- L4 (evidence, 2026-12-29): Cata Club modules captured from its QA environment (`make qa-up`) with seeded people; the El Horno panel from a disposable local database. The hero of cataclub.com shows minors: every face and banner in that capture is pixelated and blurred.
- L5 (evidence): build, lint (0 errors) and 8 tests pass. `/work` and `/en/work` at 1440, 390 and 320 wide and with reduced motion: no overflow, no failed request, no console error. Not tested: real phone, Safari, Firefox.
- L6 (open, user): English level (CV says B2, PRODUCT.md B1), email (page unl.edu.ec, CV gmail), the sentence about AI agents, a link from the home, and when to publish.
- L7 (user, 2026-12-29): "la veo muy simple y mucho texto, y de cataclub mostar el sistema si es que el usuario quiere verlo, el portafolio seria para un trabajo para aldings entonces tan técnico no conviene"
- L8 (decision): sheets of colour that cover each other, each with a recording of the published landing on desktop and phone (24 fps, 1.2 to 3 MB, loaded only when they come on screen). Recorded with stepped time, so their own animations keep their speed.
- L9 (evidence): 1440x900, 1920x1080, 820x1180, 390x844, 390x664: no overflow, no errors, the recordings play. Not tested: real phone, Safari, Firefox.
- L10 (user, 2026-12-29): "está buena la idea, pero quiero que la animación sea más lenta y que no pongas que sólo lo hago en Landings, sino que hago sistemas que dije digitalizo negocio"
- L11 (decision): the claim is "Digitalizo negocios."; the third phone of the first screen is the Cata Club system. Recordings at under half the speed, with rests. El Horno ends on the second flavour and Van Gogh on the WhatsApp step: past that, the slow recording showed a film out of step.
- L12 (user, 2026-12-29): "yo creo que hay que mejorar la redacción un poco y con la animación, me refiero a lo que yo voy escaneando no en sin animación de la pantalla del negocio, no sino como voy explorando y se va a presentarnos como esas tarjetitas hacerlo más lento"
- L13 (decision): each card climbs over 1.7 screens of scroll and rests 0.7 before the next (`--rise`, `--rest` in `work.css`). The scroll cue of the home guides the longer way; its look moved to `src/components/loja/cue.css`. Copy says what each business gets. Cata Club: receipts arrive online, the club checks them; it does not charge online.
- L14 (evidence): measured in Chromium, the card moves at about 60% of the scroll; a zero duration left by the build made it jump, so the CSS writes 1ms. 1440x900, 820x1180, 390x844, 390x664 and reduced motion: no overflow, no errors, keyboard focus lands on a visible control. Not tested: real phone, Safari, Firefox.
- L15 (user, 2026-12-29): "aepadillae@gmail.com que vaya a ese". The whole site uses it (`siteConfig.email`). The CV still shows aepadillaespinoza@gmail.com until the user says which one it should carry.
