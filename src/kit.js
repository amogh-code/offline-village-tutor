// What the four pages around the tool share: the clothesline, titles cut from cloth,
// hems that sew themselves as you scroll, and one clock for everything that moves.
import * as snd from './sound.js';
import { V, Spring, clamp, quilting, letters } from './stage.js';
import { canvas, piece, thread, run, box, smooth, DYE, light, mix } from './cloth.js';
import { needle } from './shapes.js';
import { LANGS, setLang, lang, t } from './words.js';
import { $, each, on, make, saved, mark, FONT, DPR } from './parts.js';

export function wide() { return window.innerWidth >= 1000; }
export function calmNow() { V.calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); return V.calm; }

// ---- one clock: a picture is drawn only while it is on the screen ----
var shows = [], ticking = 0, last = 0, stale = 1;
export function show(el, draw, still) { // still: draw once, then only when asked
  var s = { el: el, draw: draw, still: still, due: 1, on: false, near: false, fresh: 1, wake: function () { s.due = 1; start(); } }; shows.push(s); stale = 1; start(); return s;
}
function look() { var H = window.innerHeight; stale = 0; shows.forEach(function (s) { var r = s.el.getBoundingClientRect(); s.on = r.width > 0 && r.bottom > -40 && r.top < H + 40; s.near = s.on || s.still && r.width > 0 && r.bottom > -H && r.top < H * 2.2; }); }
function start() { if (!ticking) { ticking = 1; requestAnimationFrame(beat); } }
var pace = .016, odd = 0; // a slow phone moves the living pictures on every second frame, so the page itself keeps up with the finger
function beat(ms) {
  var now = ms / 1000, dt = clamp(now - last, .001, .05), go = 0, drew = 0; if (now - last < .2) pace += (now - last - pace) * .06; last = now; if (stale) look(); odd = pace > .021 && !odd; if (pace > .021 && !odd) dt *= 2;
  shows.forEach(function (s) {
    if (s.on && !s.still && !V.calm && odd) { go = 1; return; }
    if (s.on ? !(s.due || !s.still && !V.calm) : !(s.near && s.due)) return;
    if (s.still && drew > (s.on && !s.fresh ? 1 : 0)) { go = 1; return; }
    s.due = 0; s.fresh = 0; drew++; if (s.draw(V.calm ? 4.4 : now, dt) || !s.still && !V.calm) { go = 1; if (s.still) s.due = 1; }
  });
  if (go || shows.some(function (s) { return s.near && s.due; })) requestAnimationFrame(beat); else ticking = 0;
}
var scrolled = 0; function ahead() { // while the reader rests, the still pictures further down are drawn one by one
  var s = shows.filter(function (s) { return s.still && s.fresh && s.due && s.el.offsetWidth; })[0]; if (!s) return;
  if (Date.now() - scrolled > 200) { s.fresh = s.due = 0; if (s.draw(V.calm ? 4.4 : last, .016)) s.due = 1; } setTimeout(ahead, 110);
}
export function inner(e) { var s = getComputedStyle(e); return e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); }
export function moved() { stale = 1; start(); }
export function settle(springs, draw) { // run springs to rest, drawing each step; with reduced motion, go straight there
  return function (dt) { var live = 0; springs.forEach(function (s) { if (V.calm) { s.v = s.to; s.s = 0; } else { s.step(dt); if (s.still()) s.v = s.to; else live = 1; } }); draw(); return live; };
}

// ---- titles, cut out of cloth, line by line ----
export function title(e) {
  var words = t(e.getAttribute('data-t')) || e.getAttribute('data-en') || e.textContent, W = e.clientWidth, H = window.innerHeight, S = e.getAttribute('data-size').split(','), big = window.innerWidth >= 700, L = e.lang === 'en' ? 'en' : lang();
  if (!e.getAttribute('data-en')) e.setAttribute('data-en', e.textContent);
  var px = big ? Math.min(window.innerWidth * S[1] / 100, H * S[2] / 100, 150) : Math.min(S[0] * window.innerWidth / 390, H * (S[3] || .072)), tall = L === 'kn' ? 1.3 : L === 'hi' ? 1.14 : 1.0, lines = [''], m = canvas(4, 4).getContext('2d'), mid = e.className.indexOf('mid') >= 0 || !wide(), C = e.getAttribute('data-ink').split(',');
  if (L === 'kn') px *= .74; if (L === 'hi') px *= .92; px = Math.max(24, px); m.font = '700 ' + px + 'px ' + FONT;
  words.split(' ').forEach(function (w) { var i = lines.length - 1, s = lines[i] ? lines[i] + ' ' + w : w; if (lines[i] && m.measureText(s).width > W - px * .25) lines.push(w); else lines[i] = s; });
  var wide_ = Math.max.apply(0, lines.map(function (l) { return m.measureText(l).width; })); if (wide_ > W - 8) { px *= (W - 8) / wide_; m.font = '700 ' + px + 'px ' + FONT; }
  var hh = px * (lines.length * tall + .34), c = canvas(W * DPR, hh * DPR), x = c.getContext('2d'); x.scale(DPR, DPR);
  lines.forEach(function (l, i) { letters(x, l, mid ? W / 2 : 2, px * (.86 + i * tall), px, FONT, C[i % C.length], { align: mid ? 'center' : 'left', print: i % 2 ? 'dots' : 'buti', ink: .3 }, DPR); });
  c.style.width = W + 'px'; c.style.height = hh + 'px'; c.setAttribute('aria-hidden', 'true'); e.innerHTML = ''; e.appendChild(make('span', words, 'unseen')); e.appendChild(c);
}

// ---- the clothesline ----
var pegs = [], wind = 0, swinging = 0, swingAt = 0, lastY = 0;
var CLOTH = { home: '#F2B71F', product: '#22336B', about: '#A4243D', made: '#F4EDDC', go: '#DB1F78', name: '#F4EDDC' };
function pinked(w, h, n) { // the zigzag that pinking shears leave
  var o = [], i, a = Math.round(w / n), b = Math.round(h / n), dx = w / a, dy = h / b; for (i = 0; i < a; i++) o.push(i * dx, 0, (i + .5) * dx, n * .5); for (i = 0; i < b; i++) o.push(w, i * dy, w - n * .5, (i + .5) * dy); for (i = a; i > 0; i--) o.push(i * dx, h, (i - .5) * dx, h - n * .5); for (i = b; i > 0; i--) o.push(0, i * dy, n * .5, (i - .5) * dy); return o;
}
export function scrap(w, h, color, o) { // one cut of cloth with a pinked edge
  o = o || {}; var P = 10, c = canvas((w + P * 2) * DPR, (h + P * 2) * DPR), x = c.getContext('2d'); x.scale(DPR, DPR); x.translate(P, P);
  piece(x, pinked(w, h, o.tooth || 6), color, { w: 3.2, edge: 0, print: o.print, ink: o.ink || .25, size: o.size || 22 }, DPR); thread(x, run(box(6, 6, w - 12, h - 12, 3), 6, 4, null, true), o.edge || (light(color) ? '#C98F5E' : 'rgba(255,255,255,.75)'), o.w || 2);
  c.style.width = w + P * 2 + 'px'; c.style.height = h + P * 2 + 'px'; c.style.left = c.style.top = -P + 'px'; c.setAttribute('aria-hidden', 'true'); c.className = 'swatch'; return c;
}
function hang() {
  $('line').style.paddingRight = ''; $('tongues').style.right = wide() ? document.querySelector('.go').offsetWidth + 58 + 'px' : '';
  if (wide()) { var far = 0; each('.peg', function (a) { if (a.className.indexOf('go') < 0) far = Math.max(far, a.offsetLeft + a.offsetWidth); }); far += 14 - $('tongues').offsetLeft; if (far > 0) $('line').style.paddingRight = far * 2 + 'px'; } // long words move the line along
  pegs = []; each('.peg', function (a) {
    var old = a.querySelectorAll('canvas'), i; for (i = old.length - 1; i >= 0; i--) a.removeChild(old[i]); if (!a.offsetWidth) return;
    var here = a.getAttribute('aria-current'), kind = a.getAttribute('data-c'), c = scrap(a.offsetWidth, a.offsetHeight, CLOTH[kind], here ? { edge: kind === 'about' ? '#F2B71F' : '#DB1F78', w: 3.4 } : {}); a.insertBefore(c, a.firstChild);
    var p = canvas(18 * DPR, 30 * DPR), x = p.getContext('2d'); x.scale(DPR, DPR); x.translate(4, 2); [0, 5].forEach(function (d) { x.fillStyle = 'rgba(24,8,12,.3)'; x.fillRect(d + 1, 2, 4.6, 24); x.fillStyle = d ? '#D9A860' : '#E8BE7C'; x.fillRect(d, 0, 4.6, 24); }); x.fillStyle = '#6E3B12'; x.fillRect(-.5, 8, 10.6, 2.6); p.className = 'clip'; p.style.width = '18px'; p.style.height = '30px'; p.setAttribute('aria-hidden', 'true'); a.appendChild(p);
    pegs.push({ a: a, s: new Spring(0, 60 + Math.random() * 25, 3.4) });
  });
  rope();
}
function rope() {
  var c = $('rope'), W = c.parentNode.clientWidth, x; c.width = W * DPR; c.height = 34 * DPR; c.style.width = W + 'px'; c.style.height = '34px'; x = c.getContext('2d'); x.scale(DPR, DPR); var P = [], i; for (i = 0; i <= 24; i++) P.push(i / 24 * W, 9 + Math.sin(i / 24 * 3.1416) * 7);
  [['rgba(24,8,12,.28)', 4, 3], ['#8A5A38', 4.2, 0], ['#C98F5E', 1.6, -.8]].forEach(function (q) { x.beginPath(); x.moveTo(P[0], P[1] + q[2]); for (i = 2; i < P.length; i += 2) x.lineTo(P[i], P[i + 1] + q[2]); x.strokeStyle = q[0]; x.lineWidth = q[1]; if (q[1] < 2 && x.setLineDash) x.setLineDash([7, 5]); x.stroke(); });
}
export function blow(v) { if (V.calm) return; pegs.forEach(function (p, i) { p.s.s += v * (.8 + (i * 7 % 5) * .12); }); if (!swinging) { swinging = 1; swingAt = 0; requestAnimationFrame(sway); } }
function sway(ms) {
  var dt = swingAt ? clamp((ms - swingAt) / 1000, .001, .04) : .016, live = 0; swingAt = ms;
  pegs.forEach(function (p) { p.s.step(dt); p.s.v = clamp(p.s.v, -22, 22); if (Math.abs(p.s.v) + Math.abs(p.s.s) * .1 > .08) live = 1; else p.s.v = p.s.s = 0; p.a.style.webkitTransform = p.a.style.transform = p.s.v ? 'rotate(' + p.s.v.toFixed(2) + 'deg)' : ''; });
  if (live) requestAnimationFrame(sway); else swinging = 0;
}

// ---- hems: a white running stitch between two cloths, sewn pink as you scroll past ----
var hems = [], sewing = 0;
function stitchHems() {
  hems.forEach(function (h) { h.e.parentNode && h.e.parentNode.removeChild(h.e); }); hems = [];
  each('main > section', function (s, i) {
    if (!i) return; var W = document.documentElement.clientWidth, e = make('i', null, 'hem'), a = strip(W, 'rgba(255,255,255,.8)', 4), b = strip(W, DYE.rani, 5.4), hold = make('i'), n = canvas(74 * DPR, 60 * DPR), x = n.getContext('2d'); x.scale(DPR, DPR); x.translate(4, 54); x.rotate(-.62); needle(x, 74); n.style.width = '74px'; n.style.height = '60px'; n.className = 'needle';
    e.setAttribute('aria-hidden', 'true'); hold.appendChild(b); e.appendChild(a); e.appendChild(hold); e.appendChild(n); s.insertBefore(e, s.firstChild); hems.push({ e: e, s: s, hold: hold, n: n, W: W, p: new Spring(0, 40, 9) });
  }); sewHems();
}
function strip(W, color, w) { var c = canvas(W * DPR, 12 * DPR), x = c.getContext('2d'); x.scale(DPR, DPR); thread(x, run([0, 5, W, 5], 14, 9), color, w); c.style.width = W + 'px'; c.style.height = '12px'; return c; }
export function sewHems() {
  var H = window.innerHeight; hems.forEach(function (h) { var y = h.s.getBoundingClientRect().top; h.p.to = y < -30 ? 1 : y > H ? 0 : clamp((H * .96 - y) / (H * .62), 0, 1); h.on = y > -80 && y < H + 80; if (V.calm) h.p.v = h.p.to; });
  if (!sewing) { sewing = 1; requestAnimationFrame(sewStep); }
}
var sewAt = 0; function sewStep(ms) {
  var dt = clamp((ms - sewAt) / 1000, .001, .04), live = 0; sewAt = ms; hems.forEach(function (h) { if (!h.on) { h.p.v = h.p.to; h.p.s = 0; } else { h.p.step(dt); if (!h.p.still()) live = 1; } var X = clamp(h.p.v, 0, 1) * h.W; h.hold.style.width = X + 'px'; h.n.style.webkitTransform = h.n.style.transform = 'translate(' + (X - 5) + 'px,0) rotate(' + clamp(h.p.s * 14, -16, 16) + 'deg)'; h.n.style.opacity = X > 4 && X < h.W - 4 ? 1 : 0; });
  if (live) requestAnimationFrame(sewStep); else sewing = 0;
}

// ---- dyed cotton behind each part of the page ----
function grounds() { each('[data-cloth]', function (s) { var c = s.getAttribute('data-cloth'); s.style.backgroundColor = c; s.style.backgroundImage = 'url(' + quilting(c, DPR, c === '#F4EDDC' ? 'rgba(190,160,110,.35)' : 'rgba(255,255,255,.22)').toDataURL() + ')'; s.style.backgroundSize = '240px 240px'; }); }

// ---- setting a page up ----
export function year() { try { var s = JSON.parse(saved('year') || 'null'); return s && s.v === 1 && (s.m > 0 || s.turn > 0) && s.m < 12 ? s : null; } catch (e) { return null; } }
function sound(q) { snd.mute(!q); each('.hush', function (h) { h.className = 'round hush' + (q ? '' : ' quiet'); h.setAttribute('aria-pressed', q); }); }
export function page(o) { // o.words after a change of language, o.size after a change of width
  calmNow(); var L = saved('lang') || (/^hi/.test(navigator.language) ? 'hi' : /^kn/.test(navigator.language) ? 'kn' : 'en'), name = document.body.getAttribute('data-page'), only = name === 'made'; setLang(only ? 'en' : L);
  if (!only) LANGS.forEach(function (l) { var b = make('button', l[1]); b.setAttribute('data-l', l[0]); b.setAttribute('aria-label', l[2]); b.lang = l[0]; on(b, 'click', function () { snd.wake(); snd.press(); setLang(l[0]); saved('lang', l[0]); words(); size(); blow(40); }); $('tongues').appendChild(b); });
  var hush = make('button', '<svg viewBox="0 0 24 24"><path d="M9 18V5l10-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/><path class="cut" d="M3 3l18 18"/></svg>', 'round hush'); $('tongues').appendChild(hush); on(hush, 'click', function () { var q = snd.muted(); sound(q); saved('sound', q ? '1' : '0'); if (q) { snd.wake(); snd.pluck(4); } }); sound(saved('sound') === '1');
  function words() {
    document.documentElement.lang = lang(); each('[data-t]', function (e) { var k = e.getAttribute('data-t').split('.'), w = t(k[0], { kb: window.KB && KB.file }); if (e.className.indexOf('cut-out') < 0) e.textContent = k[1] ? w[k[1]] : w; });
    each('.hush', function (h) { h.setAttribute('aria-label', t('sound')); h.title = t('sound'); }); each('#tongues [data-l]', function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-l') === lang()); });
    var y = year(); each('.resume', function (e) { e.hidden = !y; }); if (y) each('.begin', function (e) { e.href = 'play.html?go=1'; e.className = e.className.replace(/ ?long/, '') + ' long'; e.textContent = t('carry', { m: t('months')[y.m % 12] }); }); // a year half sewn is offered first
    if (o.words) o.words();
  }
  var W = 0, H = 0; function size() { W = window.innerWidth; H = window.innerHeight; each('.cut-out', title); hang(); stitchHems(); if (o.size) o.size(); moved(); thumb(); }
  grounds(); words(); size(); document.body.setAttribute('data-ready', '1'); var late; on(window, 'resize', function () { if (window.innerWidth === W && Math.abs(window.innerHeight - H) < 130) { moved(); return; } clearTimeout(late); late = setTimeout(size, 120); });
  on(window, 'scroll', function () { var y = window.pageYOffset; blow(clamp((y - lastY) * -.35, -14, 14)); lastY = y; moved(); scrolled = Date.now(); sewHems(); thumb(); }); setTimeout(ahead, 500); lastY = window.pageYOffset;
  each('.peg', function (a, i) { on(a, 'mouseenter', function () { pegs.forEach(function (p) { if (p.a === a) p.s.s += i % 2 ? 90 : -90; }); blow(.001); snd.press(); }); on(a, 'focus', function () { pegs.forEach(function (p) { if (p.a === a) p.s.s += 60; }); blow(.001); }); });
  on(document, 'keydown', function (e) { if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && (e.target === document.body || e.target === document.documentElement)) location.href = year() ? 'play.html?go=1' : 'play.html'; });
  if (document.readyState === 'complete') mark(); else on(window, 'load', mark); setTimeout(function () { blow(26); }, 250); if (location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  // on a phone, Start waits under the thumb whenever no other Start is on the screen
  function thumb() { if (wide()) return; var H = window.innerHeight, seen = false; each('.begin', function (b) { var r = b.getBoundingClientRect(); if (r.bottom < H + 6 && r.bottom > 60) seen = true; }); $('thumb').className = 'button rani' + (seen ? ' off' : ''); $('thumb').tabIndex = seen ? -1 : 0; }
}
