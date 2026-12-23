// The page around the quilt: languages, fingers and keys, the mistake toy, the rain and the pocket.
import * as game from './game.js';
import * as hero from './hero.js';
import * as snd from './sound.js';
import { V, sprite, look, put, cloth, quilting, letters, forget, Spring, clamp, putTag, tick } from './stage.js';
import { canvas, piece, thread, run, box, smooth, oval, DYE } from './cloth.js';
import { C } from './scenes.js';
import { LANGS, setLang, lang, t, explain, VOICE } from './words.js';
import { BUGS, readMistake, solve } from './wrong.js';
import { PLACES, FIRST, LAST, rainOf, monsoon, normal } from './rain.js';
import { rng } from './rng.js';
import { Mini, scene, onto } from './mini.js';
import { newLearner, hear } from './learner.js';
import { CROPS, grow } from './crop.js';
import { needle } from './shapes.js';

function $(id) { return document.getElementById(id); }
function each(q, g) { var l = document.querySelectorAll(q); for (var i = 0; i < l.length; i++) g(l[i], i); }
function on(el, ev, g) { el.addEventListener(ev, g); }
function make(tag, html, cls) { var e = document.createElement(tag); if (html != null) e.innerHTML = html; if (cls) e.className = cls; return e; }
function saved(k, v) { try { if (v === '') { localStorage.removeItem('quilt.' + k); return null; } if (v == null) return localStorage.getItem('quilt.' + k); localStorage.setItem('quilt.' + k, v); } catch (e) {} return null; }
var FONT = 'Quilt,QuiltK,sans-serif', DPR = Math.min(2, window.devicePixelRatio || 1); V.font = FONT;

// ---- fingers: touch, mouse, or pen, on browsers old and new ----
function fingers(el, down, move, up, keep) {
  var on_ = 0, r; function xy(e) { r = el.getBoundingClientRect(); var p = e.touches && e.touches[0] || e.changedTouches && e.changedTouches[0] || e; return [p.clientX - r.left, p.clientY - r.top]; }
  var touched = 0;
  on(el, 'touchstart', function (e) { touched = Date.now(); on_ = 1; var p = xy(e); down(p[0], p[1]); });
  el.addEventListener('touchmove', function (e) { if (on_) { var p = xy(e); if (keep && keep(p[0], p[1]) && e.cancelable) e.preventDefault(); move(p[0], p[1]); } }, { passive: false });
  on(el, 'touchend', function () { on_ = 0; touched = Date.now(); up(); }); on(el, 'touchcancel', function () { on_ = 0; up(); });
  on(el, 'mousedown', function (e) { if (Date.now() - touched < 900) return; on_ = 2; var p = xy(e); down(p[0], p[1]); e.preventDefault(); el.focus && el.focus({ preventScroll: true }); });
  on(window, 'mousemove', function (e) { if (on_ === 2) { var p = xy(e); move(p[0], p[1]); } }); on(window, 'mouseup', function () { if (on_ === 2) { on_ = 0; up(); } });
}

// ---- languages ----
function paintWords() {
  document.documentElement.lang = lang(); chitN = -1; dotStep = -1;
  each('[data-t]', function (e) { if (e.className.indexOf('cut-out') >= 0) heading(e); else e.textContent = t(e.getAttribute('data-t')); });
  $('go').textContent = t('go'); $('keep').textContent = t('keep'); $('again').textContent = t('again'); $('sewyear').textContent = t('pickGo'); $('file').textContent = t('pocketB'); $('skip').textContent = old() ? t('carry', { m: t('months')[old().m % 12] }) : t('skip'); $('sewit').textContent = t('sew'); $('howout').setAttribute('aria-label', t('close')); each('.three figcaption', function (f, i) { f.textContent = t('do3')[i]; }); $('lims').innerHTML = ''; t('howLims').forEach(function (l) { $('lims').appendChild(make('li', l)); }); $('kb').textContent = t('pocketS', { kb: window.KB || 400 });
  $('say').setAttribute('aria-label', t('say')); each('.hush', function (h) { h.setAttribute('aria-label', t('sound')); }); $('out').setAttribute('aria-label', t('back')); $('n1').textContent = t('know')[0]; $('n2').textContent = t('know')[1]; $('n3').textContent = t('know')[2];
  each('#tongues button', function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-l') === lang()); }); toy(); years(); 
}
function heading(e) { // a heading cut out of cloth; the words stay there for screen readers
  var text = t(e.getAttribute('data-t')), w = Math.min(window.innerWidth > 1500 ? 1400 : 1000, window.innerWidth - 28), P = (e.getAttribute('data-px') || '50,84').split(','), indic = lang() === 'kn' ? 1.3 : lang() === 'hi' ? 1.12 : 1.02, px = +P[w < 600 ? 0 : 1] * (lang() === 'kn' ? .74 : 1) * (window.innerWidth > 1500 && window.innerHeight > 860 ? 1.3 : 1) * (w >= 600 || w > 370 || P[0] > 48 ? 1 : .86) * (e.getAttribute('data-px') && window.innerHeight < 700 && w < 600 ? .8 : 1), m = canvas(4, 4).getContext('2d'), lines = [''], color = e.getAttribute('data-ink'); m.font = '700 ' + px + 'px ' + FONT;
  text.split(' ').forEach(function (word) { var i = lines.length - 1, s = lines[i] ? lines[i] + ' ' + word : word; if (lines[i] && m.measureText(s).width > w - px * .4) lines.push(word); else lines[i] = s; });
  var H = px * (lines.length * indic + .5), c = canvas(w * DPR, H * DPR), x = c.getContext('2d'); x.scale(DPR, DPR); lines.forEach(function (l, i) { letters(x, l, w / 2, px * (.94 + i * indic), px, FONT, color, { align: 'center', print: i % 2 ? 'dots' : 'buti', ink: .4 }, DPR); });
  c.style.width = w + 'px'; c.setAttribute('aria-hidden', 'true'); e.innerHTML = ''; e.appendChild(make('span', text, 'unseen')); e.appendChild(c);
}
function speak(l) { setLang(l); saved('lang', l); paintWords(); game.relang(); }
function old() { return game.saved(); }

// ---- sound is off until it is asked for ----
function sound(q) { snd.mute(!q); if (sound.once) saved('sound', q ? '1' : '0'); each('.hush', function (h) { h.className = 'round hush' + (q ? '' : ' quiet'); h.setAttribute('aria-pressed', q); }); if (q && sound.once) { snd.wake(); snd.pluck(4); } sound.once = 1; }

// ---- the start screen, and how it works: small patches that play by themselves ----
var minis = [], howMinis = [], reel = 0, chitN = -1, dots = null, dotStep = -1;
var FIELD = { name: 'fence', n: { l: 6, w: 4 }, answer: 20, plan: [], ideas: [] }, ROWS = { name: 'sow', n: { r: 3, c: 4 }, answer: 12, plan: [], ideas: [] };
function act(D, c, wait, given, len) { if (c < wait) { D.t = -1; D.given = null; D.good = false; D.keep = 1; return; } D.given = given; D.t = c - wait; D.good = +given === D.job.answer; D.keep = clamp((len - c) / .4, 0, 1); }
function goes(kind) { return function (D, now) { var c = V.calm ? 4.4 : now % 6.4; if (kind === 0) act(D, c, 1.3, '12', 6.4); if (kind === 1) act(D, c, .7, '15', 6.4); if (kind === 2) { act(D, c, .3, '20', 6.9); return clamp((c - 2.7) / 2.2, 0, 1); } return 0; }; }
function build() { // sized for this screen
  var w = Math.min(window.innerWidth > 1500 ? 1360 : 1080, window.innerWidth), tall = window.innerHeight, px = Math.floor(w < 701 ? Math.min((w - 28) * .3, tall * .17) : Math.min(w * .25, tall * .31)); minis = [];
  each('.three canvas', function (c, i) { minis.push(new Mini(c, px, DPR, scene(i ? 'fence' : 'sow', i ? FIELD : ROWS), goes(i))); });
  var g = $('gift'), k = (w < 701 ? 104 : 150) * DPR / 3500; if (!build.quilt) build.quilt = 1; setTimeout(function () { var q = game.sample(k * 1.6); g.width = q.width; g.height = q.height; g.style.width = (w < 701 ? 104 : 168) + 'px'; g.getContext('2d').drawImage(q, 0, 0); }, 60);
  var W = Math.min(300, w - 60); howMinis = [new Mini($('h0'), W, DPR, scene('fence', FIELD), goes(1))];
  var y = rainOf(pick.place, 1972), cr = {}; Object.keys(CROPS).forEach(function (k) { cr[k] = grow(k, y); }); howMinis.push(new Mini($('h4'), W, DPR, scene('harvest', null, { crops: cr, year: { crop: 'millet' } }), function () { return 0; })); dotStep = -1; rainRows(W);
}
function rainRows(W) { // one stitch for each centimetre, a row for each month
  var c = $('h3'), x, y = rainOf(pick.place, 1972), k, i, seg; c.width = W * DPR; c.height = W * DPR; c.style.width = c.style.height = W + 'px'; x = c.getContext('2d'); x.scale(W * DPR / 300, W * DPR / 300); x.fillStyle = '#F4EDDC'; x.fillRect(0, 0, 300, 300); x.font = '700 15px ' + FONT; x.fillStyle = '#22336B'; x.textAlign = 'center'; x.fillText('Marathwada 1972', 150, 26); x.font = '700 13px ' + FONT; x.textAlign = 'left';
  for (i = 0; i < 12; i++) { var m = (i + 5) % 12, n = Math.round(y[m] / 10), Y = 50 + i * 20.5; x.fillStyle = '#22336B'; x.fillText(t('months')[i], 14, Y + 4); seg = []; for (k = 0; k < n; k++) seg.push(104 + k * 13, Y, 104 + k * 13 + 8, Y); if (seg.length) thread(x, seg, '#2C5FB3', 4); }
}
var TOLD = [['sow', 1, true], ['rain', 1, true], ['fence', 2, true], ['share', 2, false], ['bazaar', 1, true], ['roti', 2, false], ['tree', 1, true]];
function crowd(now) { // the thousand learners, easy sums on the left, hard on the right
  var st = V.calm ? 5 : Math.floor(now / 1.1) % 9, i; if (st === dotStep) return; if (!dots || st < dotStep || dotStep < 0) dots = newLearner(7); for (i = Math.max(0, dotStep + (st < dotStep ? -99 : 0)); i < Math.min(st, TOLD.length); i++) if (i >= (st < dotStep || dotStep < 0 ? 0 : dotStep)) hear(dots, TOLD[i][0], TOLD[i][1], TOLD[i][2]); dotStep = st;
  var c = $('h2'), W = Math.min(300, window.innerWidth - 60), x, r = rng(3), top = 0; c.width = W * DPR; c.height = W * DPR; c.style.width = c.style.height = W + 'px'; x = c.getContext('2d'); x.scale(W * DPR / 300, W * DPR / 300); x.fillStyle = '#331631'; x.fillRect(0, 0, 300, 300); dots.forEach(function (d) { top = Math.max(top, d.w); });
  dots.forEach(function (d) { var X = 16 + d.t / 8.5 * 268, Y = 18 + r() * 214, a = Math.sqrt(d.w / top); x.globalAlpha = .12 + .88 * a; x.fillStyle = a > .5 ? '#F2B71F' : '#E9A3C4'; x.beginPath(); x.arc(X, Y, 1.1 + 3.1 * a, 0, 7); x.fill(); }); x.globalAlpha = 1; x.fillStyle = '#F4EDDC'; x.font = '700 16px ' + FONT; x.textAlign = 'left'; x.fillText('2 + 3', 14, 270); x.textAlign = 'right'; x.fillText('4x + 9 = 2x + 37', 286, 270); x.textAlign = 'center'; for (i = 0; i < TOLD.length; i++) { x.beginPath(); x.arc(150 + (i - 3) * 16, 288, 5, 0, 7); x.fillStyle = i < st ? (TOLD[i][2] ? '#7FB069' : '#DB1F78') : 'rgba(255,255,255,.25)'; x.fill(); }
}
function chits(now) { var L = [35, 30, 79, 5], i = V.calm ? 0 : Math.floor(now / 2.6) % L.length; if (i === chitN) return; chitN = i; each('.chit', function (c) { c.innerHTML = '52 − 27 = <u>' + (c.parentNode.className === 'clue' ? 35 : L[i]) + '</u>'; }); $('hwhy').textContent = explain(readMistake([['sub', 52, 27]], L[i], []), {}) || ''; }
function play(ms) {
  var s = !$('start').hidden, h = !$('how').hidden; if (!s && !h) { reel = 0; return; } requestAnimationFrame(play); var now = ms / 1000; chits(now);
  (s ? minis : []).forEach(function (m) { m.draw(now); }); if (h) { var top = $('how').scrollTop, H = window.innerHeight; howMinis.forEach(function (m) { var y = m.cv.offsetTop; if (y < top + H && y + 320 > top) m.draw(now); }); crowd(now); }
}
function reels() { if (!reel) { reel = 1; requestAnimationFrame(play); } }
function cover(id) { $(id).hidden = false; $(id).className = 'over'; $(id).scrollTop = 0; $('tongues').hidden = id === 'how'; document.body.className = (document.body.className.replace(/ ?covered/, '') + ' covered').trim(); game.run_(false); reels(); }
function uncover(id, then) { var e = $(id); e.className = 'over gone'; e.scrollTop = 0; $('tongues').hidden = false; setTimeout(function () { e.hidden = true; if ($('start').hidden && $('how').hidden) { document.body.className = document.body.className.replace(/ ?covered/, '').trim(); game.run_(true); } if (then) then(); }, V.calm ? 0 : 620); if (id === 'start') { document.body.className = document.body.className.replace(/ ?covered/, '').trim(); game.run_(true); } }
function sign() { // the shared mark may arrive after play has begun, and browsers before 2018 need plainer rules for it
  var h = document.getElementById('amogh-signature'), c; if (!h || !window.Amogh) return; if (game.where() !== 'hero') Amogh.tuck(true);
  if (h.shadowRoot && !(window.CSS && CSS.supports && CSS.supports('left', 'env(x,0px)'))) { c = document.createElement('style'); c.textContent = '.spot{left:18px;bottom:18px}.credit{left:54px;bottom:31px}.tucked .credit{opacity:0;visibility:hidden}'; h.shadowRoot.appendChild(c); window.dispatchEvent(new Event('resize')); }
}
function peek(e) { if (window.Amogh && Amogh.tuck && game.where() === 'hero') Amogh.tuck(e.scrollTop > 40 && e.scrollTop < e.scrollHeight - e.clientHeight - 40); }
function route() { if (location.hash === '#how') { if ($('how').hidden) cover('how'); } else if (!$('how').hidden) uncover('how'); }

// ---- the mistake toy ----
var SUMS = { sub: [[52, 27], [305, 148], [64, 38], [500, 263], [71, 46]], add: [[47, 38], [586, 257], [68, 75], [29, 6]], mul: [[36, 4], [24, 13], [70, 8], [47, 8]], div: [[612, 6], [84, 4], [96, 8], [420, 7]] }, SG = { add: '+', sub: '−', mul: '×', div: '÷' }, toyAt = { op: 'sub', i: 0 };
function toy() {
  var s = SUMS[toyAt.op][toyAt.i % SUMS[toyAt.op].length], a = s[0], b = s[1], right = solve([[toyAt.op, a, b]]), box = $('tries'), seen = {}, list = [];
  $('ta').textContent = a; $('tb').innerHTML = '<em>' + SG[toyAt.op] + '</em>' + b; $('tv').value = ''; $('found').innerHTML = ''; box.innerHTML = '';
  Object.keys(BUGS[toyAt.op]).forEach(function (id) { var v; try { v = BUGS[toyAt.op][id](a, b); } catch (e) { return; } if (v == null || v === right || v < 0 || v > 99999 || v !== v || seen[v]) return; seen[v] = 1; var m = readMistake([[toyAt.op, a, b]], v, []); if (m && explain(m, {})) list.push([v, m.op + m.id, m.w]); });
  var kinds = {}, shown = 0; list.sort(function (p, q) { return q[2] - p[2]; }).forEach(function (q) { var k = explain(readMistake([[toyAt.op, a, b]], q[0], []), {}); if (kinds[k] || shown > 3) return; kinds[k] = 1; shown++; var e = make('button', q[0]); e.setAttribute('data-touch', ''); on(e, 'click', function () { $('tv').value = q[0]; tell(); }); box.appendChild(e); });
  var more = make('button', '↻'); more.setAttribute('aria-label', t('wrongAgain')); on(more, 'click', function () { snd.wake(); snd.press(); toyAt.i++; toy(); }); box.appendChild(more);
}
function tell() {
  var s = SUMS[toyAt.op][toyAt.i % SUMS[toyAt.op].length], v = $('tv').value.replace(/\D/g, ''), f = $('found'); if (!v) return; snd.wake(); v = +v; f.className = ''; void f.offsetWidth; f.className = 'pop';
  if (v === solve([[toyAt.op, s[0], s[1]]])) { f.textContent = t('wrongRight'); snd.pluck(5); return; }
  var m = readMistake([[toyAt.op, s[0], s[1]]], v, []), e = m && explain(m, {}); f.textContent = e || t('wrongNo', { v: v }); if (e) { snd.pluck(2); snd.pluck(4, .1); } else snd.off();
}

// ---- 117 years of rain, one thread a year ----
var pick = { place: 20, year: 1972 }, needleX = new Spring(1972, 170, 14), yearsOn = 0, sums = null;
function years() {
  var cv = $('years'), W = Math.min(1040, $('more').clientWidth - 24), H = 270, x, i, q = 0, L = 16, R = W - 16, step = (R - L) / (LAST - FIRST + 1), base = H - 34, top = 0, n = monsoon(normal(pick.place)); cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; x = cv.getContext('2d'); x.scale(DPR, DPR);
  if (!sums || sums.place !== pick.place) { sums = { place: pick.place, v: [], top: 0 }; for (i = FIRST; i <= LAST; i++) { var r = rainOf(pick.place, i), m = r ? monsoon(r) : null; sums.v.push(m); if (m) sums.top = Math.max(sums.top, m); } }
  var s = (base - 66) / sums.top, seg = [], w = Math.max(1.6, step * .58), g = Math.max(5, w * 2.2), at = needleX.v;
  sums.v.forEach(function (v, i) { if (v == null) return; var X = L + (i + .5) * step, hh = v * s, near = Math.exp(-Math.pow((FIRST + i - at) / 1.6, 2)), y; if (FIRST + i === pick.year) return; for (y = 0; y < hh - 1; y += g + 2.6) seg.push(X + near * 0, base - y - near * 7, X, base - Math.min(hh, y + g) - near * 7); });
  thread(x, seg, '#2C5FB3', w);
  var v = sums.v[pick.year - FIRST], X = L + (pick.year - FIRST + .5) * step, one = [], y; for (y = 0; y < v * s - 1; y += g + 2.6) one.push(X, base - y - 7, X, base - Math.min(v * s, y + g) - 7); thread(x, one, DYE.rani, Math.max(w * 1.8, 4));
  thread(x, run([L, base - n * s, R, base - n * s], 9, 7), '#8A5A38', 2); x.fillStyle = '#6E4630'; x.font = '700 15px ' + FONT;
  [1901, 1930, 1960, 1990, 2017].forEach(function (yr) { x.textAlign = yr === 1901 ? 'left' : yr === 2017 ? 'right' : 'center'; x.fillText(yr, yr === 1901 ? L : yr === 2017 ? R : L + (yr - FIRST + .5) * step, H - 8); });
  x.font = '700 27px ' + FONT; var text = pick.year + '  ' + v + ' mm', tw = x.measureText(text).width, tx = clamp(L + (at - FIRST + .5) * step, tw / 2 + 14, W - tw / 2 - 14); x.save(); x.translate(tx - tw / 2 - 12, 6); piece(x, box(0, 0, tw + 24, 40, 8), DYE.rani, { w: 3.4, edge: 'rgba(255,255,255,.8)', len: 7 }, DPR); x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText(text, 12, 30); x.restore();
  x.beginPath(); x.moveTo(L + (at - FIRST + .5) * step, 48); x.lineTo(X, base - v * s - 9); x.strokeStyle = DYE.rani; x.lineWidth = 2.4; x.stroke();
  cv.setAttribute('aria-valuemin', FIRST); cv.setAttribute('aria-valuemax', LAST); cv.setAttribute('aria-valuenow', pick.year); cv.setAttribute('aria-valuetext', text + ', ' + t(game.verdict(pick.place, pick.year)));
  $('place').value = pick.place;
}
function toYear(y, dir) { y = clamp(Math.round(y), FIRST, LAST); var k = 0; while (!rainOf(pick.place, y) && k++ < 120) { y += dir || 1; if (y > LAST) { y = LAST; dir = -1; } if (y < FIRST) { y = FIRST; dir = 1; } } if (y !== pick.year) { pick.year = y; snd.stitch(); } needleX.to = y; if (!yearsOn) { yearsOn = 1; requestAnimationFrame(swing); } }
var swingT = 0; function swing(ms) { var dt = Math.min(.04, (ms - swingT) / 1000 || .016); swingT = ms; needleX.step(dt); years(); if (needleX.still()) { needleX.v = needleX.to; yearsOn = 0; years(); } else requestAnimationFrame(swing); }
function toPlace(p) { pick.place = (p + PLACES.length) % PLACES.length; sums = null; if (!rainOf(pick.place, pick.year)) toYear(pick.year, 1); snd.wake(); snd.press(); years(); }

// ---- the pocket ----
var slide = new Spring(0, 90, 9), pocketOn = 0, pocketT = 0;
function pocket(ms) {
  var cv = $('phone'), W = 300, H = 330, x = cv.getContext('2d'), dt = Math.min(.04, (ms - pocketT) / 1000 || .016); pocketT = ms;
  if (!pocket.art) { cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var a = pocket.art = canvas(150 * DPR, 260 * DPR), y = a.getContext('2d'); y.scale(DPR, DPR); y.translate(10, 8); piece(y, box(0, 0, 124, 230, 18), '#262124', { w: 5, edge: 0 }, DPR); piece(y, box(9, 20, 106, 172, 6), '#F2B71F', { w: 3, edge: 0 }, DPR); piece(y, oval(62, 211, 9), '#5B6675', { w: 2, edge: 0 }, DPR);
    ['#7A4C30', '#22336B', '#2F6B45', '#A4243D', '#176A70', '#4A2B5C', '#A8D0DE', '#E9A51C', '#B24E2C', '#331631', '#F4EDDC', '#7FB069'].forEach(function (c, i) { y.save(); y.translate(15 + i % 3 * 32, 30 + Math.floor(i / 3) * 39); piece(y, box(0, 0, 29, 35, 2), c, { w: 2.2 }, DPR); y.restore(); });
    var b = pocket.cloth = canvas(W * DPR, 220 * DPR); y = b.getContext('2d'); y.scale(DPR, DPR); y.translate(45, 14); piece(y, smooth([0, 6, 52, 14, 105, 17, 158, 14, 210, 6, 208, 120, 200, 160, 105, 192, 10, 160, 2, 120], true, 7), '#22336B', { w: 7, print: 'stripe', ink: .12, size: 18, edge: '#F2B71F', len: 12, gap: 7 }, DPR); thread(y, run([26, 48, 105, 84, 184, 48], 11, 7), '#F2B71F', 4); }
  slide.step(dt); x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H); x.save(); x.translate(150, 8 + slide.v * 76); x.rotate(-.1 + slide.v * .1); x.drawImage(pocket.art, -75, 0, 150, 260); x.restore(); x.drawImage(pocket.cloth, 0, 118, W, 220);
  if (slide.still()) pocketOn = 0; else requestAnimationFrame(pocket);
}
function tuckIn(v) { slide.to = v; if (!pocketOn) { pocketOn = 1; requestAnimationFrame(pocket); } }

// ---- set up ----
function placeGo() { $('go').style.top = (hero.H.tall ? hero.H.mid : V.h - 44) + 'px'; }
var wasW = 0; function lay() { game.resize(); placeGo(); if (window.innerWidth !== wasW) { wasW = window.innerWidth; each('.cut-out', heading); years(); build(); } }
function begin() {
  var L = saved('lang') || (/^hi/.test(navigator.language) ? 'hi' : /^kn/.test(navigator.language) ? 'kn' : 'en'); setLang(L);
  var hush = make('button', $('hush').innerHTML, 'round hush'); on(hush, 'click', function () { sound(snd.muted()); }); $('hush').className = 'round hush'; $('tongues').appendChild(hush); LANGS.forEach(function (l) { var b = make('button', l[1]); b.setAttribute('data-l', l[0]); b.setAttribute('aria-label', l[2]); b.lang = l[0]; on(b, 'click', function () { snd.wake(); snd.press(); speak(l[0]); }); $('tongues').appendChild(b); });
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok', '/', '-'].forEach(function (k) {
    var b = make('button', k === 'back' ? '<svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/></svg>' : k === 'ok' ? '<svg viewBox="0 0 24 24"><path d="M4 13l5 6L20 6"/></svg>' : k === '-' ? '−' : k, (k === 'ok' ? 'ok ' : '') + (k > 0 && k < 10 ? '' : 'low')); b.type = 'button';
    if (k === 'back') b.id = 'k-back'; if (k === '/') b.id = 'k-slash'; if (k === '-') b.id = 'k-minus'; b.setAttribute('aria-label', k === 'ok' ? 'OK' : k); on(b, 'click', function () { snd.wake(); game.key(k); }); $('keys').appendChild(b); });
  ['k-slash', 'k-minus'].forEach(function (k) { $('keys').insertBefore($(k), $('keys').getElementsByTagName('button')[9]); });
  ['sub', 'add', 'mul', 'div'].forEach(function (o) { var b = make('button', SG[o]); b.setAttribute('aria-pressed', o === toyAt.op); b.setAttribute('data-touch', ''); on(b, 'click', function () { snd.wake(); snd.press(); toyAt.op = o; toyAt.i = 0; each('#ops button', function (e) { e.setAttribute('aria-pressed', e === b); }); toy(); }); $('ops').appendChild(b); });
  PLACES.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (p) { var o = make('option', p[0]); o.value = p[1]; $('place').appendChild(o); }); pick.place = PLACES.indexOf('Marathwada') >= 0 ? PLACES.indexOf('Marathwada') : 20;
  each('[data-cloth]', function (s) { var c = s.getAttribute('data-cloth'); s.style.backgroundColor = c; s.style.backgroundImage = 'url(' + quilting(c, DPR, c === '#F4EDDC' ? 'rgba(190,160,110,.35)' : 'rgba(255,255,255,.22)').toDataURL() + ')'; s.style.backgroundSize = '240px 240px'; });
  var gold = 'url(' + quilting(DYE.haldi, DPR, 'rgba(255,255,255,.3)').toDataURL() + ')'; ['panel', 'bar', 'start', 'how'].forEach(function (i) { $(i).style.backgroundImage = gold; $(i).style.backgroundSize = '240px 240px'; });
  game.init($('cv')); fingers($('stage'), game.down, game.move, game.up, function (x, y) { return game.where() !== 'hero' || hero.H.far > 8 && !hero.H.done && Math.abs(x - hero.H.sx) > 0; });
  on($('go'), 'click', function () { game.begin(PLACES.indexOf('Marathwada'), 1972); }); on($('next'), 'click', game.pressNext); on($('out'), 'click', out); on($('shut'), 'click', out); on($('keep'), 'click', function () { snd.finish(); game.keep(); });
  on($('again'), 'click', function () { var r = rng(Date.now()), p, y; do { p = r.int(0, PLACES.length - 1); y = r.int(FIRST, LAST); } while (!rainOf(p, y)); game.begin(p, y); });
  on($('hush'), 'click', function () { sound(snd.muted()); }); on($('say'), 'click', function () { snd.say(game.question(), VOICE[lang()]); });
  on(document, 'keydown', function (e) {
    var k = e.key, m = game.where(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (!$('how').hidden) { if (k === 'Escape') location.hash = ''; return; } if (!$('start').hidden) { if (k === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); $('begin').click(); } else if (k === 'Escape') $('skip').click(); return; }
    if (m === 'hero') { if ((k === 'Enter' || k === ' ') && (e.target === $('stage') || e.target === document.body)) { e.preventDefault(); snd.wake(); if (hero.H.done) $('go').click(); else game.auto(); } return; }
    if (m === 'end') { if (k === 'Escape') game.leave(); return; }
    if (k === 'Backspace') { e.preventDefault(); game.key('back'); } else if (/^[0-9]$/.test(k)) { var q = document.querySelector('#pick:not([hidden])'); game.key(k); } else if (k === '/' || k === '-') { e.preventDefault(); game.key(k); } else if (k === '*' || k === '#') game.key(k === '#' ? '-' : '/'); else if (k === 'Escape') out(); else if (k === 'm' || k === 'M') sound(snd.muted());
    else if (k === 'Enter' && !(e.target.tagName === 'BUTTON' && e.target.id !== 'next')) { e.preventDefault(); game.key('Enter'); }
    else if (/^Arrow(Left|Down|Right|Up)$/.test(k)) game.choose({ ArrowLeft: 'rice', ArrowDown: 'peanut', ArrowUp: 'peanut', ArrowRight: 'millet' }[k]);
  });
  on($('tv'), 'keydown', function (e) { if (e.key === 'Enter') tell(); }); var wait; on($('tv'), 'input', function () { clearTimeout(wait); wait = setTimeout(tell, 900); });
  on($('place'), 'change', function () { toPlace(+$('place').value); }); on($('before'), 'click', function () { step(-1); }); on($('afterp'), 'click', function () { step(1); });
  function step(d) { var s = $('place'); s.selectedIndex = (s.selectedIndex + d + s.length) % s.length; toPlace(+s.value); }
  var ycv = $('years'), yr = function (x) { var W = parseFloat(ycv.style.width); return FIRST + (x - 16) / (W - 32) * (LAST - FIRST + 1) - .5; }; fingers(ycv, function (x) { snd.wake(); toYear(yr(x)); }, function (x) { toYear(yr(x)); }, function () {}, function () { return true; });
  on(ycv, 'keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 }[e.key]; if (d) { e.preventDefault(); toYear(pick.year + d, d < 0 ? -1 : 1); } });
  on($('sewyear'), 'click', function () { game.begin(pick.place, pick.year); });
  on($('file'), 'click', function () { tuckIn(1); snd.wake(); snd.good(); }); on($('phone'), 'click', function () { tuckIn(slide.to ? 0 : 1); snd.wake(); snd.swish(); });
  if (window.POCKET) $('pocket').hidden = true; requestAnimationFrame(pocket);
  function out() { game.leave(); placeGo(); paintWords(); }
  game.store({ get: function () { return saved('year'); }, set: function (v) { saved('year', v); } });
  on($('begin'), 'click', function () { snd.wake(); hero.reset(false); $('go').hidden = true; uncover('start', function () { $('stage').focus({ preventScroll: true }); }); saved('seen', '1'); });
  on($('skip'), 'click', function () { var o = old(); uncover('start'); if (o) game.begin(o.place, o.year, o); else game.begin(PLACES.indexOf('Marathwada'), 1972); });
  on($('howout'), 'click', function () { if (history.replaceState) { history.replaceState(null, '', location.pathname + location.search); route(); } else location.hash = ''; }); on(window, 'hashchange', route); ['how', 'start'].forEach(function (i) { on($(i), 'scroll', function () { peek($(i)); }); });
  on($('sewit'), 'click', function () { snd.wake(); game.key('ok'); }); on($('ans'), 'click', function () { if (document.body.className.indexOf('mouse') >= 0) document.body.className = document.body.className.indexOf('typing') >= 0 ? document.body.className.replace(/ ?typing/, '') : document.body.className + ' typing'; });
  // a mouse gets a needle to sew with, and no keypad in the way
  if (window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.body.className += ' mouse'; var nc = canvas(48, 40), nx = nc.getContext('2d'); nx.translate(2, 36); nx.rotate(-.7); needle(nx, 42); var url = nc.toDataURL(), css = make('style', '.mouse.playing #stage{cursor:url(' + url + ') 2 36,crosshair}'); document.head.appendChild(css);
    var lx = 0, ly = 0; on($('stage'), 'mousemove', function (e) { var r = $('stage').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; game.hover(x, y, x - lx, y - ly); lx = x; ly = y; }); on($('stage'), 'mouseleave', game.unhover);
  }
  if (+saved('cap') >= 1) V.cap = Math.min(2, +saved('cap')); game.loop.onSlow = function (c) { saved('cap', String(c)); };
  sound(saved('sound') === '1'); paintWords(); lay(); hero.reset(false); document.body.setAttribute('data-ready', '1'); cover('start'); if (location.hash === '#how') route(); setTimeout(function () { var l = $('load'); if (l) l.parentNode.removeChild(l); }, 700);
  var late; on(window, 'resize', function () { clearTimeout(late); late = setTimeout(lay, 120); });
  // stop drawing when the quilt is out of sight
  on(window, 'scroll', function () { if (game.where() === 'hero' && $('start').hidden && $('how').hidden) game.run_((window.pageYOffset || 0) < V.h); });
  if (!window.POCKET && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
}
window.quilt = game; if (document.readyState === 'complete') sign(); else on(window, 'load', sign); window.onerror = null; // from here on, only a failure of our own should show the sorry note
function first() { try { begin(); } catch (e) { document.getElementById('load').style.display = 'none'; document.getElementById('oops').hidden = false; if (window.console) console.error(e); } }
if (document.fonts && document.fonts.load) { var go = 0, once = function () { if (!go++) first(); }; Promise.all([document.fonts.load('700 20px Quilt', 'Aअ'), document.fonts.load('700 20px QuiltK', 'ಅ')]).then(once, once); setTimeout(once, 2500); } else setTimeout(first, 600);
