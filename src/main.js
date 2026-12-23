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

function $(id) { return document.getElementById(id); }
function each(q, g) { var l = document.querySelectorAll(q); for (var i = 0; i < l.length; i++) g(l[i], i); }
function on(el, ev, g) { el.addEventListener(ev, g); }
function make(tag, html, cls) { var e = document.createElement(tag); if (html != null) e.innerHTML = html; if (cls) e.className = cls; return e; }
function saved(k, v) { try { if (v == null) return localStorage.getItem('quilt.' + k); localStorage.setItem('quilt.' + k, v); } catch (e) {} return null; }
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
  document.documentElement.lang = lang(); document.title = 'The Village Quilt';
  each('[data-t]', function (e) { if (e.className === 'cut-out') heading(e); else e.textContent = t(e.getAttribute('data-t')); });
  $('go').textContent = t('go'); $('keep').textContent = t('keep'); $('again').textContent = t('again'); $('sewyear').textContent = t('pickGo'); $('file').textContent = t('pocketB'); $('kb').textContent = t('pocketS', { kb: window.KB || 400 });
  $('say').setAttribute('aria-label', t('say')); $('hush').setAttribute('aria-label', t('sound')); $('out').setAttribute('aria-label', t('back')); $('n1').textContent = t('know')[0]; $('n2').textContent = t('know')[1]; $('n3').textContent = t('know')[2];
  each('#tongues button', function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-l') === lang()); }); toy(); years(); 
}
function heading(e) { // a heading cut out of cloth; the words stay there for screen readers
  var text = t(e.getAttribute('data-t')), w = Math.min(900, $('more').clientWidth - 24), px = w < 600 ? 50 : 84, m = canvas(4, 4).getContext('2d'), lines = [''], color = e.getAttribute('data-ink'); m.font = '750 ' + px + 'px ' + FONT;
  text.split(' ').forEach(function (word) { var i = lines.length - 1, s = lines[i] ? lines[i] + ' ' + word : word; if (lines[i] && m.measureText(s).width > w - px * .4) lines.push(word); else lines[i] = s; });
  var H = px * (lines.length * 1.02 + .5), c = canvas(w * DPR, H * DPR), x = c.getContext('2d'); x.scale(DPR, DPR); lines.forEach(function (l, i) { letters(x, l, w / 2, px * (.94 + i * 1.02), px, FONT, color, { align: 'center', print: i % 2 ? 'dots' : 'buti', ink: .4 }, DPR); });
  c.style.width = w + 'px'; c.setAttribute('aria-hidden', 'true'); e.innerHTML = ''; e.appendChild(make('span', text, 'unseen')); e.appendChild(c);
}
function speak(l) { setLang(l); saved('lang', l); paintWords(); game.relang(); }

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
function placeGo() { $('go').style.top = (V.h - (hero.H.tall ? 34 : 40)) + 'px'; }
function lay() { var h = $('stage').clientHeight; game.resize(); placeGo(); if (!document.body.className) { each('.cut-out', heading); years(); } }
function begin() {
  var L = saved('lang') || (/^hi/.test(navigator.language) ? 'hi' : /^kn/.test(navigator.language) ? 'kn' : 'en'); setLang(L);
  LANGS.forEach(function (l) { var b = make('button', l[1]); b.setAttribute('data-l', l[0]); b.setAttribute('aria-label', l[2]); b.lang = l[0]; on(b, 'click', function () { snd.wake(); snd.press(); speak(l[0]); }); $('tongues').appendChild(b); });
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok', '/', '-'].forEach(function (k) {
    var b = make('button', k === 'back' ? '<svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/></svg>' : k === 'ok' ? '<svg viewBox="0 0 24 24"><path d="M4 13l5 6L20 6"/></svg>' : k === '-' ? '−' : k, k === 'ok' ? 'ok' : k === '/' || k === '-' ? 'half' : ''); b.type = 'button';
    if (k === '/') b.id = 'k-slash'; if (k === '-') b.id = 'k-minus'; b.setAttribute('aria-label', k === 'ok' ? 'OK' : k); on(b, 'click', function () { snd.wake(); game.key(k); }); $('keys').appendChild(b); });
  $('keys').insertBefore($('k-slash'), $('keys').firstChild); $('keys').insertBefore($('k-minus'), $('keys').firstChild);
  ['sub', 'add', 'mul', 'div'].forEach(function (o) { var b = make('button', SG[o]); b.setAttribute('aria-pressed', o === toyAt.op); b.setAttribute('data-touch', ''); on(b, 'click', function () { snd.wake(); snd.press(); toyAt.op = o; toyAt.i = 0; each('#ops button', function (e) { e.setAttribute('aria-pressed', e === b); }); toy(); }); $('ops').appendChild(b); });
  PLACES.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (p) { var o = make('option', p[0]); o.value = p[1]; $('place').appendChild(o); }); pick.place = PLACES.indexOf('Marathwada') >= 0 ? PLACES.indexOf('Marathwada') : 20;
  each('[data-cloth]', function (s) { var c = s.getAttribute('data-cloth'); s.style.backgroundColor = c; s.style.backgroundImage = 'url(' + quilting(c, DPR).toDataURL() + ')'; s.style.backgroundSize = '240px 240px'; });
  document.body.style.backgroundImage = 'none';
  game.init($('cv')); fingers($('stage'), game.down, game.move, game.up, function (x, y) { return game.where() !== 'hero' || hero.H.far > 8 && !hero.H.done && Math.abs(x - hero.H.sx) > 0; });
  on($('go'), 'click', function () { game.begin(PLACES.indexOf('Marathwada'), 1972); }); on($('next'), 'click', game.pressNext); on($('out'), 'click', game.leave); on($('shut'), 'click', game.leave); on($('keep'), 'click', function () { snd.finish(); game.keep(); });
  on($('again'), 'click', function () { var r = rng(Date.now()), p, y; do { p = r.int(0, PLACES.length - 1); y = r.int(FIRST, LAST); } while (!rainOf(p, y)); game.begin(p, y); });
  on($('hush'), 'click', function () { snd.mute(!snd.muted()); $('hush').className = 'round' + (snd.muted() ? ' quiet' : ''); if (!snd.muted()) snd.pluck(4); }); on($('say'), 'click', function () { snd.say(game.question(), VOICE[lang()]); });
  on(document, 'keydown', function (e) {
    var k = e.key, m = game.where(); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (m === 'hero') { if ((k === 'Enter' || k === ' ') && (e.target === $('stage') || e.target === document.body)) { e.preventDefault(); snd.wake(); if (hero.H.done) $('go').click(); else game.auto(); } return; }
    if (m === 'end') { if (k === 'Escape') game.leave(); return; }
    if (k === 'Backspace') { e.preventDefault(); game.key('back'); } else if (/^[0-9]$/.test(k)) { var q = document.querySelector('#pick:not([hidden])'); game.key(k); } else if (k === '/' || k === '-') { e.preventDefault(); game.key(k); } else if (k === '*' || k === '#') game.key(k === '#' ? '-' : '/'); else if (k === 'Escape') game.leave();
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
  paintWords(); lay(); hero.reset(false); game.run_(true); document.body.setAttribute('data-ready', '1');
  var late; on(window, 'resize', function () { clearTimeout(late); late = setTimeout(lay, 120); });
  // stop drawing when the quilt is out of sight
  on(window, 'scroll', function () { if (game.where() === 'hero') game.run_((window.pageYOffset || 0) < V.h); });
  if (!window.POCKET && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
}
window.quilt = game;
if (document.fonts && document.fonts.load) { var go = 0, once = function () { if (!go++) begin(); }; Promise.all([document.fonts.load('700 20px Quilt', 'Aअ'), document.fonts.load('700 20px QuiltK', 'ಅ')]).then(once, once); setTimeout(once, 2500); } else setTimeout(begin, 600);
