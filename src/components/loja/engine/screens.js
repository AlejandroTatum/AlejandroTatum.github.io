// The systems at work. Every interface is rebuilt from its own code (see the path on each one); `play(a)` sets it to
// any moment of its action, from 0 to 1, so scrolling back undoes it.

const FILES = '/loja/';
const clamp = (t) => Math.min(1, Math.max(0, t));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (t) => t * t * (3 - 2 * t);
const out = (t) => 1 - (1 - t) ** 3;
/** Falls from above, lands hard, gives a little. */
const stamp = (t, from = 3.4) => (t <= 0 ? from : t < 0.55 ? from - (from - 0.9) * (t / 0.55) ** 2 : 1 - 0.1 * Math.cos((t - 0.55) / 0.45 * Math.PI * 1.5) * (1 - t) / 0.45);

const css = (el, k, v) => { const o = (el.kept ??= {}); if (o[k] !== v) { o[k] = v; el.style.setProperty(k, v); } };
const cls = (el, name, on) => { const o = (el.kept ??= {}); if (o['.' + name] !== on) { o['.' + name] = on; el.classList.toggle(name, on); } };
const text = (el, v) => { if (el.said !== v) { el.said = v; el.textContent = v; } };
const shift = (el, x, y, more = '') => css(el, 'transform', `translate(${x},${y})${more}`);

const ARROW = '<svg viewBox="0 0 12 17" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v2H7v2h1v2h1v2H8v1H6v-1H5v-2H4v-2H3v1H2v1H1v1H0z"/><path fill="#131316" d="M1 2h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H6v3h1v2h1v2H6v-2H5v-2H4v-1H3v1H2v1H1z"/></svg>';

// ---- Cata Club: ../cata_club/frontend/src/app/payments/page.tsx, PaymentReview.tsx -----------

const PAYMENTS = [
  ['Emilia Torres', 'Paga: Rosa Torres', '1 ene → 31 ene', '$25,00', 'Transferencia', 1],
  ['Mateo Cueva', 'Paga: Daniel Cueva', '1 ene → 31 ene', '$25,00', 'Transferencia', 0],
  ['Lucía Herrera', 'Paga: la misma persona', '1 ene → 31 ene', '$25,00', 'Efectivo', 1],
  ['Tomás Andrade', 'Paga: Inés Andrade', '1 ene → 31 ene', '$25,00', 'Transferencia', 0],
  ['Sara Jaramillo', 'Paga: Pablo Jaramillo', '1 ene → 31 ene', '$25,00', 'Transferencia', 0],
];
const badge = (ok) => `<b class="badge ${ok ? 'good' : 'warn'}">${ok ? 'Validado' : 'Por validar'}</b>`;
const cata = {
  html: `<div class="win" data-bar="cataclub.com/payments"><div class="ui cata">
    <nav><strong>Cata Club</strong><span>Panel</span><span>Miembros</span><span class="on">Pagos</span></nav>
    <div class="page">
      <h3>Todos los pagos</h3>
      <div class="pills"><span>Pendientes <b class="left">3</b></span><span class="mid">Validados</span><span class="mid far">Rechazados</span><span class="on">Todos</span></div>
      <div class="rows"><div class="row head"><span>Jugador</span><span>Período</span><span>Monto</span><span>Estado</span><span></span></div>
      ${PAYMENTS.map(([who, payer, period, amount, method, ok], i) => `<div class="row${i === 1 ? ' hero' : ''}">
        <span class="who"><b>${who}</b><small>${payer}</small></span><span class="when">${period}<small>${method}</small></span><span class="amount">${amount}</span>
        <span class="state">${i === 1 ? `${badge(0)}<i class="hit">${badge(1)}</i>` : badge(ok)}</span><span class="go">${ok ? '<em>Detalle</em>' : `<em class="btn${i === 1 ? ' open' : ''}">Revisar →</em>${i === 1 ? '<em class="later">Detalle</em>' : ''}`}</span></div>`).join('')}
      </div>
    </div>
    <div class="review"><p class="top">${badge(0)}</p><h4>Mateo Cueva</h4><p>Paga: Daniel Cueva</p>
      <dl><div><dt>Monto esperado</dt><dd>$25,00</dd></div><div><dt>Período</dt><dd>1 ene → 31 ene</dd></div></dl>
      <div class="proof"><p>Comprobante adjunto</p><i></i></div>
      <p class="check"><i></i><span>Revisé el pago y confirmo los puntos anteriores</span></p>
      <p class="acts"><b class="approve">Aprobar pago</b><b class="reject">Rechazar pago…</b></p></div>
    <p class="toast">Pago aprobado. La membresía ahora está activa.</p>
  </div></div>`,
  pointer: [[0, null], [0.16, '.open'], [0.22, '.open', 1], [0.36, '.check i'], [0.42, '.check i', 1], [0.52, '.approve'], [0.58, '.approve', 1], [0.72, '.approve'], [1, null]],
  play(a, $, tight) {
    const panel = ease(seg(a, 0.22, 0.33)) * (1 - ease(seg(a, 0.6, 0.68))), hit = seg(a, 0.68, 0.84), paid = a >= 0.735;
    const away = `${((1 - panel) * 104).toFixed(2)}%`;
    shift($('.review'), tight ? '0' : away, tight ? away : '0');
    css($('.review'), 'visibility', panel > 0 ? 'inherit' : 'hidden');
    cls($('.check'), 'on', a >= 0.41);
    cls($('.approve'), 'ready', a >= 0.41);
    const row = $('.hero');
    css(row, '--fill', (out(seg(a, 0.72, 0.86)) * 100).toFixed(1) + '%');
    css(row, '--up', (1 + 0.035 * out(seg(a, 0.72, 0.8))).toFixed(4));
    cls(row, 'paid', paid);
    css($('.hit'), 'transform', `scale(${stamp(hit).toFixed(3)}) rotate(${(-9 * (1 - out(hit))).toFixed(2)}deg)`);
    css($('.hit'), 'opacity', hit > 0 ? 1 : 0);
    // Everything around takes the blow.
    const jolt = a > 0.768 && a < 0.85 ? Math.sin((a - 0.768) / 0.082 * Math.PI * 3) * (0.85 - a) / 0.082 * 0.35 : 0;
    shift($('.page'), '0', `${jolt.toFixed(3)}em`);
    text($('.left'), paid ? '2' : '3');
    shift($('.toast'), '0', `${((out(seg(a, 0.8, 0.9)) - 1) * 190).toFixed(1)}%`);
  },
};

// ---- ASO: ../aso-computacion-admin/app/admin/events/_components/event-form.tsx, _components/publish-preview.tsx
// and the public ../aso-computacion-landing/src/components/{SiteHeader,Hero,About}.astro. The photograph of the hero shows
// real students, so its frame holds the isotype, as the site itself does in "Apoyo" ------------------------------------

const EVENT = 'Taller de Git';
const ISO = `<img src="${FILES}aso-isotipo.svg" alt="">`;
const mini = `<div class="mini"><p class="date"><b>14</b><span>ene</span></p><div><p class="when">Próximo · jue 14 ene · 15:00</p><strong>${EVENT}</strong><p class="ins"><span>Con formulario</span><i>Inscribirme →</i></p></div></div>`;
const aso = {
  html: `<div class="win" data-bar="Panel de la directiva"><div class="ui aso">
    <div class="admin"><p class="back">← Volver a eventos</p><h3>Nuevo evento</h3>
      <label>Título<b class="field title"></b></label>
      <div class="two"><label>Fecha<b class="field">14/01/2027</b></label><label>Hora<b class="field">15:00</b></label></div>
      <label>Lugar<b class="field">Laboratorio 2</b></label>
      <p class="switch">Publicado<i></i></p>
      <p class="press publish">Publicar</p>
    </div>
    <div class="sheet"><h3>Así queda</h3><p class="site">Sitio público</p>${mini}<p class="new">Nuevo en el sitio</p><div class="two"><p class="press line">Seguir editando</p><p class="press yes">Sí, publicar</p></div></div>
    <p class="done">Publicado. El sitio se actualiza en un minuto.</p>
    <div class="public"><div class="pill"><p>${ISO}<b>ASO</b> COMPUTACIÓN</p><p class="track"><span>Actividades</span><span>Novedades</span><span>Foro</span><span>Directiva</span></p></div>
      <div class="long">
        <div class="pane hero0"><div class="meta"><span>Asociación estudiantil</span><span>Carrera de Computación · UNL</span><b>Desde 2020</b></div>
          <div class="cols"><div><h4>Entérate de<i>lo que pasa en</i>Computación.</h4>${mini}</div><div class="iso">${ISO}</div></div></div>
        <div class="pane us"><h4>Somos la ASO<i>de Computación</i></h4>
          <div class="cols"><div class="iso">${ISO}</div><div class="pillar"><p>Estudiantes, comunidad y tu voz.</p><p class="no">03 · Apoyo</p><h5>Apoyo</h5><h6>Acompañamos</h6><p>Desde primer ciclo: que te sientas escuchado y apoyado desde el primer día.</p></div></div></div>
      </div></div>
  </div></div>`,
  pointer: [[0, null], [0.2, '.publish'], [0.24, '.publish', 1], [0.34, '.yes'], [0.38, '.yes', 1], [0.44, '.yes'], [0.54, null]],
  play(a, $) {
    const n = Math.round(seg(a, 0.01, 0.17) * EVENT.length);
    text($('.title'), EVENT.slice(0, n)); cls($('.title'), 'typing', a < 0.18);
    const up = ease(seg(a, 0.25, 0.32)) * (1 - ease(seg(a, 0.4, 0.45)));
    shift($('.sheet'), '0', `${((1 - up) * 102).toFixed(2)}%`);
    css($('.sheet'), 'visibility', up > 0 ? 'inherit' : 'hidden');
    const told = seg(a, 0.42, 0.45);
    shift($('.done'), '0', `${((told - 1) * 110).toFixed(1)}%`);
    // The new site slides over the panel, whole.
    const site = ease(seg(a, 0.49, 0.6));
    shift($('.public'), '0', `${((1 - site) * 101).toFixed(2)}%`);
    css($('.public'), 'visibility', site > 0 ? 'inherit' : 'hidden');
    $.wins[0].dataset.bar = site > 0.5 ? 'aso-computacion-landing.pages.dev' : 'Panel de la directiva';
    const land = seg(a, 0.6, 0.72), tk = $('.hero0 .mini');
    css(tk, 'transform', `scale(${stamp(land, 1.6).toFixed(3)})`); css(tk, 'opacity', land > 0 ? 1 : 0);
    shift($('.long'), '0', `${(-50 * ease(seg(a, 0.8, 0.97))).toFixed(3)}%`);
  },
};

// ---- El Horno: ../horno-product-admin/app/admin/products/_components/product-form.tsx, product-row-actions.tsx
// (a new product is inactive until it is switched on in the list) and the home that is live since 2026-12-25:
// twelve captures of its opening while it scrolls, then its catalogue with the card of ProductCard.astro -----------------

const FLAVOUR = 'Cheesecake de maracuyá', FILM = 12;
const card = (photo, name, what, price) => `<div class="card"><img src="${FILES}${photo}" alt=""><h4>${name}</h4><p class="what">${what}</p><p class="buy0"><b>${price}</b><i>Pedir</i></p></div>`;
const horno = {
  html: `<div class="win" data-bar="Panel de El Horno"><div class="ui horno">
    <div class="panel"><h3>Nuevo producto</h3>
      <div class="split"><div class="drop"><span>Elegir foto</span><img src="${FILES}h-maracuya.webp" alt=""></div>
      <div class="fields"><label>Nombre<b class="field title"></b></label><label>Precio (USD)<b class="field price"></b></label><p class="create">Crear producto</p></div></div>
      <div class="list"><h3>Productos</h3><p class="notice">Producto creado. Está inactivo: actívelo desde la lista cuando quiera publicarlo.</p>
        <div class="item"><img src="${FILES}h-maracuya.webp" alt=""><p><b>${FLAVOUR}</b>$1,50</p><p class="active"><i></i><span></span></p></div></div></div>
    <div class="shop"><div class="long">
      <div class="pane film">${Array.from({ length: FILM }, (_, i) => `<img data-n="${String(i).padStart(2, '0')}" alt="">`).join('')}<img class="scroll" alt=""></div>
      <div class="pane catalogo"><h3>El catálogo</h3><div class="cards">
        ${card('h-oreo.webp', 'Cheesecake de Oreo', 'Capas de crema suave sobre base de Oreo triturada, con más galleta por encima.', '$1,75')}
        ${card('h-frutos.webp', 'Cheesecake de frutos rojos', 'Cheesecake frío con base crocante de galleta, cubierto con salsa de frutos rojos.', '$1,50')}
        <div class="slot">${card('h-maracuya.webp', FLAVOUR, 'Cheesecake frío de maracuyá sobre base crocante de galleta con mantequilla.', '$1,50')}</div></div></div>
    </div></div></div></div>
    <p class="night"><span>De noche el sitio</span> <span>se actualiza</span></p>`,
  pointer: [[0, null], [0.13, '.create'], [0.17, '.create', 1], [0.23, '.create'], [0.27, '.active i'], [0.29, '.active i', 1], [0.32, '.active i'], [0.38, null]],
  /** One night goes by: how much of it has come, and how much has gone. */
  night: (a) => [seg(a, 0.31, 0.38), seg(a, 0.46, 0.54)],
  /** Only the pictures of the size in use are downloaded: frames on a computer, one long page on a phone. */
  ready(box, tight) {
    for (const im of box.querySelectorAll(tight ? '.scroll' : '[data-n]')) { const src = tight ? `${FILES}horno-movil.webp` : `${FILES}horno-w${im.dataset.n}.webp`; if (im.getAttribute('src') !== src) im.src = src; }
  },
  play(a, $, tight) {
    const n = Math.round(seg(a, 0.005, 0.08) * FLAVOUR.length);
    text($('.title'), FLAVOUR.slice(0, n)); cls($('.title'), 'typing', a < 0.085);
    text($('.price'), '1.50'.slice(0, Math.round(seg(a, 0.08, 0.105) * 4)));
    const photo = Math.round(seg(a, 0.1, 0.14) * 8) / 8;
    css($('.drop img'), 'clip-path', `inset(0 0 ${((1 - photo) * 100).toFixed(1)}% 0)`);
    css($('.drop img'), 'visibility', photo > 0 ? 'inherit' : 'hidden');
    const list = ease(seg(a, 0.18, 0.23)), live = a >= 0.29;
    shift($('.list'), '0', `${((1 - list) * 102).toFixed(2)}%`); css($('.list'), 'visibility', list > 0 ? 'inherit' : 'hidden');
    cls($('.active'), 'on', live); text($('.active span'), live ? 'Activo' : 'Inactivo');
    // The landing slides over the panel while it is night.
    const open = ease(seg(a, 0.4, 0.48)), shop = $('.shop');
    shift(shop, '0', `${((1 - open) * 101).toFixed(2)}%`); css(shop, 'visibility', open > 0 ? 'inherit' : 'hidden');
    $.wins[0].dataset.bar = open > 0.5 ? 'elhornodelpinguino.com' : 'Panel de El Horno';
    const dark = seg(a, 0.34, 0.37) * (1 - seg(a, 0.42, 0.45));
    css($('.night'), 'opacity', dark.toFixed(3)); css($('.night'), 'transform', `translate(-50%,-50%) scale(${(0.8 + 0.2 * out(seg(a, 0.34, 0.39))).toFixed(3)})`);
    // The opening plays as on the real page: with the scroll.
    const roll = seg(a, 0.53, 0.78), f = tight ? FILM : Math.min(FILM - 1, Math.floor(roll * FILM));
    $.all('.film img').forEach((im, i) => css(im, 'visibility', i === f ? 'inherit' : 'hidden'));
    if (tight) css($('.scroll'), 'object-position', `50% ${(roll * 100).toFixed(2)}%`);
    shift($('.long'), '0', `${(-50 * ease(seg(a, 0.8, 0.91))).toFixed(3)}%`);
    const land = seg(a, 0.9, 1), slot = $('.slot .card');
    css(slot, 'transform', `scale(${stamp(land, 1.5).toFixed(3)}) rotate(${(6 * (1 - out(land))).toFixed(2)}deg)`); css(slot, 'opacity', land > 0 ? 1 : 0);
  },
};

// ---- Van Gogh: ../van-gogh-gallery/sitio/src/pages/obras/index.astro, limones.astro ----------

const vangogh = {
  html: `<div class="win gold"><div class="ui vg">
    <div class="wall"><h3>Todas las obras.</h3><div class="hang"><img src="${FILES}v-nina-sombrero.webp" alt=""><i class="gap"></i><img src="${FILES}v-froggy.webp" alt=""><img src="${FILES}v-fan-art-cielo.webp" alt=""></div></div>
    <div class="place"></div>
    <div class="hoja"><h3>Limones</h3><p>Acrílico sobre lienzo · 30 × 40 cm</p><p class="buy"><b>Disponible</b><strong>$60</strong></p><p class="want">Me interesa</p></div>
    <img class="lemon" src="${FILES}v-limones.webp" alt="">
    <p class="chat"><b>WhatsApp</b>Hola, me interesa la obra «Limones» que vi en tu página. ¿Sigue disponible?</p>
  </div></div>`,
  pointer: [[0, null], [0.18, '.gap'], [0.24, '.gap', 1], [0.34, '.gap'], [0.56, '.want'], [0.62, '.want', 1], [0.76, '.want'], [1, null]],
  play(a, $) {
    const open = ease(seg(a, 0.24, 0.46)), from = $.at('.gap'), to = $.at('.place'), lemon = $('.lemon');
    const [x, y, w, h] = from.map((v, i) => v + (to[i] - v) * open);
    css(lemon, 'width', w.toFixed(2) + 'px'); css(lemon, 'height', h.toFixed(2) + 'px');
    shift(lemon, x.toFixed(2) + 'px', y.toFixed(2) + 'px', ` rotate(${(Math.sin(open * Math.PI) * -7).toFixed(2)}deg)`);
    css($('.wall'), 'opacity', (1 - seg(a, 0.24, 0.36)).toFixed(3));
    const sheet = out(seg(a, 0.36, 0.52));
    css($('.hoja'), 'clip-path', `inset(-8% ${((1 - sheet) * 108 - 8).toFixed(2)}% -8% -8%)`); css($('.hoja'), 'visibility', sheet > 0 ? 'inherit' : 'hidden');
    const land = seg(a, 0.64, 0.84), chat = $('.chat');
    css(chat, 'transform', `scale(${land <= 0 ? 0 : (land < 0.6 ? 1.12 * out(land / 0.6) : 1.12 - 0.12 * ease((land - 0.6) / 0.4)).toFixed(3)})`);
  },
};

// ---- Jarvis: ../jarvis-esp32/host/jarvis/userview.py, theme.py; assets/previews/jarvis.png ---

const jarvis = {
  html: `<div class="win" data-bar="Jarvis"><div class="ui jarvis">
      <p class="device"><span><b>Voice device</b> <i>esp32-s3</i></span><span class="now"><em>●</em> <b>Ready</b></span><span class="wave">${'<i></i>'.repeat(36)}</span></p>
      <div class="turn"><span class="t">09:38 <i>said</i></span><p class="said"></p></div>
      <p class="answer"><i>◆</i> <span></span></p>
      <p class="done"><i>on your PC</i> <em>✓</em> turned the volume up</p>
      <p class="typeline"><i>▸</i> Message Jarvis</p></div></div>
    <div class="level" aria-hidden="true"><b>VOLUMEN</b>${'<i></i>'.repeat(10)}</div>`,
  play(a, $) {
    const said = 'sube el volumen', reply = 'Listo, subí el volumen.';
    const talk = seg(a, 0.04, 0.34), think = a > 0.34 && a < 0.46, answer = seg(a, 0.46, 0.64);
    const [glyph, state] = a <= 0.04 || a > 0.8 ? ['●', 'Ready'] : a <= 0.34 ? ['◎', 'Listening'] : think ? ['◐', 'Thinking'] : ['◐', 'Speaking'];
    text($('.now em'), glyph); text($('.now b'), state); cls($('.now'), 'ready', state === 'Ready');
    text($('.said'), said.slice(0, Math.round(talk * said.length))); css($('.turn'), 'opacity', talk > 0.02 ? 1 : 0);
    text($('.answer span'), think ? 'Thinking…' : reply.slice(0, Math.round(answer * reply.length)));
    css($('.answer'), 'opacity', a > 0.34 ? 1 : 0); css($('.done'), 'opacity', a >= 0.62 ? 1 : 0);
    const loud = state === 'Listening' ? 1 : state === 'Speaking' ? 0.75 : 0;
    $.all('.wave i').forEach((bar, i) => {
      const v = loud * Math.abs(Math.sin(i * 0.55 + a * 60) * Math.sin(i * 0.21 - a * 23));
      css(bar, 'transform', `scaleY(${(0.1 + 0.9 * Math.round(v * 8) / 8).toFixed(3)})`);
    });
    const level = 3 + seg(a, 0.6, 0.9) * 6;
    $.all('.level i').forEach((block, i) => {
      const t = clamp(level - i);
      cls(block, 'on', t > 0); css(block, 'transform', `scale(${(t > 0 && t < 1 ? 1 + 0.5 * Math.sin(t * Math.PI) : 1).toFixed(3)})`);
    });
  },
};

// ---- YOLO: ../yolo-complexity-lab/lab.py; times from docs/screenshots/benchmark.png (CPU) ----

const RACE = [['YOLO11n', 'YOLO', 36.3], ['SSDlite', 'CNN one-stage', 58.1], ['Faster R-CNN', 'CNN two-stage', 65.3]];
const yolo = {
  html: `<div class="win slim"><div class="ui top"><p>Tres detectores. Una imagen.</p><b class="run">Ejecutar benchmark</b></div></div>
    ${RACE.map(([name, family], i) => `<div class="win lane l${i}"><div class="ui"><img src="${FILES}y-demo.webp" alt=""><div class="track"><p><b>${name}</b><small>${family}</small>${i ? '' : '<em>Menor latencia</em>'}</p><div class="bar"><i></i></div></div><p class="ms"><b>0.0</b> ms</p></div></div>`).join('')}`,
  pointer: [[0, null], [0.12, '.run'], [0.18, '.run', 1], [0.3, '.run'], [0.45, null]],
  play(a, $) {
    const clock = seg(a, 0.2, 0.92) * 73;
    $.wins.slice(1).forEach((lane, i) => {
      const [, , ms] = RACE[i], gone = Math.min(clock, ms), end = seg(clock, ms, ms + 7), q = (s) => lane.querySelector(s);
      css(q('img'), 'clip-path', `inset(0 ${(100 - 100 * out(seg(a, 0.18 + i * 0.012, 0.24 + i * 0.012))).toFixed(1)}% 0 0)`);
      css(q('.bar i'), 'transform', `scaleX(${(gone / 66).toFixed(4)})`);
      text(q('.ms b'), gone.toFixed(1));
      cls(lane, 'end', clock >= ms && ms > 0 && clock > 0);
      css(q('.ms'), 'transform', `scale(${(end > 0 ? 1 + 0.45 * (1 - out(end)) : 1).toFixed(3)})`);
    });
  },
};

export const SCREENS = { trophy: cata, pennant: aso, cake: horno, painting: vangogh, jarvis, cat: yolo };

// ---- on the page -----------------------------------------------------------------------------

/** Puts the interface in its section. It is a picture for whoever cannot see it: its sentence says the same. */
export function mount(name, section) {
  const screen = SCREENS[name], box = document.createElement('div');
  box.className = 'scr ' + name; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = screen.html + (screen.pointer ? `<div class="ptr"><i></i>${ARROW}</div>` : '');
  section.append(box);
  const found = new Map();
  const $ = (q) => { if (!found.has(q)) found.set(q, box.querySelector(q)); return found.get(q); };
  const many = new Map();
  $.all = (q) => { if (!many.has(q)) many.set(q, [...box.querySelectorAll(q)]); return many.get(q); };
  $.box = box; $.wins = [...box.querySelectorAll('.win')];
  /** Place of an element inside its window, as laid out. */
  $.at = (q) => places.get(q);
  const places = new Map();
  let stops = [], tight = false, fold = 1;

  return {
    box, wins: $.wins,
    /** Asks for the pictures of this size: at once, long before the screen is seen. */
    ready(narrow) { screen.ready?.(box, narrow); },
    /** After every layout: where the pointer goes and where things fly between. */
    measure(narrow, left) {
      tight = narrow; fold = box.clientWidth < 640 ? 0.8 : 1;
      if (name === 'painting') for (const q of ['.gap', '.place']) { const e = $(q); let x = 0, y = 0; for (let n = e; n && !n.classList.contains('ui'); n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } places.set(q, [x, y, e.offsetWidth, e.offsetHeight]); }
      if (!screen.pointer) return;
      const zero = box.getBoundingClientRect(), full = document.documentElement.clientWidth;
      // Beyond the edge that has no words.
      const side = full - left + 60;
      stops = screen.pointer.map(([a, q, press]) => {
        if (!q) return [a, side, null, 0];
        screen.play(a, $, tight);
        const r = $(q).getBoundingClientRect();
        return [a, r.left - zero.left + r.width * (r.width > 100 ? 0.86 : 0.5), r.top - zero.top + r.height * 0.55, press ?? 0];
      });
      // It comes in and goes out at the height of what it presses: it never passes over the sentence.
      stops[0][2] = stops[1][2];
      stops.at(-1)[2] = stops.at(-2)[2];
    },
    play(a) {
      screen.play(a, $, tight);
      if (!screen.pointer) return;
      let i = 0; while (i < stops.length - 2 && a > stops[i + 1][0]) i++;
      const [p, q] = [stops[i], stops[i + 1]], t = ease(seg(a, p[0], q[0])), at = (k) => p[k] + (q[k] - p[k]) * t;
      const press = stops.reduce((m, s) => (s[3] ? Math.max(m, 1 - Math.abs(a - s[0]) / 0.045) : m), 0), ring = stops.reduce((m, s) => (s[3] && a >= s[0] && a < s[0] + 0.09 ? (a - s[0]) / 0.09 : m), 0);
      css($('.ptr'), 'transform', `translate(${at(1).toFixed(1)}px,${at(2).toFixed(1)}px) scale(${(fold * (1 - 0.24 * press)).toFixed(3)})`);
      css($('.ptr'), 'visibility', a <= stops[0][0] || a >= stops.at(-1)[0] ? 'hidden' : 'inherit'); // outside its turn it would be seen when the screen leaves
      css($('.ptr i'), 'transform', `scale(${(0.3 + 1.3 * ring).toFixed(3)})`); css($('.ptr i'), 'opacity', ring > 0 ? (1 - ring).toFixed(3) : 0);
      for (const [, q, on] of screen.pointer) if (on) cls($(q), 'down', false);
      for (const [when, q, on] of screen.pointer) if (on && Math.abs(a - when) < 0.03) cls($(q), 'down', true);
    },
    night: screen.night,
  };
}

/** The colour of every cell of the grid, taken from the interface as it stands now. */
export function mosaic(box, cells, cell) {
  const zero = box.getBoundingClientRect(), W = Math.ceil(box.clientWidth / cell) + 1, H = Math.ceil(box.clientHeight / cell) + 1;
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const walk = (el, alpha) => {
    if (el.classList?.contains('ptr')) return;
    const s = getComputedStyle(el), a = alpha * s.opacity;
    if (s.display === 'none' || a < 0.3) return;
    const r = el.getBoundingClientRect(), x = (r.left - zero.left) / cell, y = (r.top - zero.top) / cell, w = r.width / cell, h = r.height / cell;
    c.save();
    if (s.visibility !== 'hidden') {
      c.globalAlpha = a;
      if (el.tagName === 'IMG') { if (el.complete && el.naturalWidth) c.drawImage(el, x, y, w, h); }
      else if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') { c.fillStyle = s.backgroundColor; c.fillRect(x, y, w, h); }
      const words = [...el.childNodes].filter((n) => n.nodeType === 3 && n.data.trim());
      if (words.length) {
        const range = document.createRange(); c.fillStyle = s.color; c.globalAlpha = a * 0.5;
        for (const n of words) { range.selectNodeContents(n); for (const q of range.getClientRects()) c.fillRect((q.left - zero.left) / cell, (q.top - zero.top + q.height * 0.2) / cell, q.width / cell, q.height * 0.6 / cell); }
      }
    }
    if (s.overflow !== 'visible') { c.beginPath(); c.rect(x, y, w, h); c.clip(); }
    for (const child of el.children) walk(child, a);
    c.restore();
  };
  walk(box, 1);
  const { data } = c.getImageData(0, 0, W, H);
  return cells.map(([col, row]) => { const o = (row * W + col) * 4; return [data[o], data[o + 1], data[o + 2]]; });
}
