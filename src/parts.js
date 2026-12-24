// Pieces of the page that the tool and the product pages share: headings cut from cloth,
// the mistake toy, the rain picker, the learners and the pocket.
import * as game from './game.js';
import * as snd from './sound.js';
import { V, cloth, letters, Spring, clamp } from './stage.js';
import { canvas, piece, thread, run, box, smooth, oval, DYE } from './cloth.js';
import { lang, t, explain } from './words.js';
import { BUGS, readMistake, solve } from './wrong.js';
import { PLACES, FIRST, LAST, rainOf, monsoon, normal } from './rain.js';

export function $(id) { return document.getElementById(id); }
export function each(q, g) { var l = document.querySelectorAll(q); for (var i = 0; i < l.length; i++) g(l[i], i); }
export function on(el, ev, g) { el.addEventListener(ev, g); }
export function make(tag, html, cls) { var e = document.createElement(tag); if (html != null) e.innerHTML = html; if (cls) e.className = cls; return e; }
export function saved(k, v) { try { if (v === '') { localStorage.removeItem('quilt.' + k); return null; } if (v == null) return localStorage.getItem('quilt.' + k); localStorage.setItem('quilt.' + k, v); } catch (e) {} return null; }
export function mark() { // the shared credit; browsers before 2018 need plainer rules to find its corner
  var h = $('amogh-signature'), c; if (!h || !window.Amogh) return false;
  if (h.shadowRoot && !(window.CSS && CSS.supports && CSS.supports('left', 'env(x,0px)'))) { c = make('style'); c.textContent = '.spot{left:18px;bottom:18px}.credit{left:54px;bottom:31px}.tucked .credit{opacity:0;visibility:hidden}'; h.shadowRoot.appendChild(c); window.dispatchEvent(new Event('resize')); }
  return true;
}
export var FONT = 'Quilt,QuiltK,sans-serif', DPR = Math.min(2, window.devicePixelRatio || 1); V.font = FONT;

// ---- fingers: touch, mouse, or pen, on browsers old and new ----
export function fingers(el, down, move, up, keep) {
  var on_ = 0, r; function xy(e) { r = el.getBoundingClientRect(); var p = e.touches && e.touches[0] || e.changedTouches && e.changedTouches[0] || e; return [p.clientX - r.left, p.clientY - r.top]; }
  var touched = 0;
  on(el, 'touchstart', function (e) { touched = Date.now(); on_ = 1; var p = xy(e); down(p[0], p[1]); });
  el.addEventListener('touchmove', function (e) { if (on_) { var p = xy(e); if (keep && keep(p[0], p[1]) && e.cancelable) e.preventDefault(); move(p[0], p[1]); } }, { passive: false });
  on(el, 'touchend', function () { on_ = 0; touched = Date.now(); up(); }); on(el, 'touchcancel', function () { on_ = 0; up(); });
  on(el, 'mousedown', function (e) { if (Date.now() - touched < 900) return; on_ = 2; var p = xy(e); down(p[0], p[1]); e.preventDefault(); el.focus && el.focus({ preventScroll: true }); });
  on(window, 'mousemove', function (e) { if (on_ === 2) { var p = xy(e); move(p[0], p[1]); } }); on(window, 'mouseup', function () { if (on_ === 2) { on_ = 0; up(); } });
}

export function heading(e) { // a heading cut out of cloth; the words stay there for screen readers
  var text = t(e.getAttribute('data-t')), w = Math.min(window.innerWidth > 1500 ? 1400 : 1000, window.innerWidth - 28), P = (e.getAttribute('data-px') || '50,84').split(','), indic = lang() === 'kn' ? 1.3 : lang() === 'hi' ? 1.12 : 1.02, px = +P[w < 600 ? 0 : 1] * (lang() === 'kn' ? .74 : 1) * (window.innerWidth > 1500 && window.innerHeight > 860 ? 1.3 : 1) * (w >= 600 || w > 370 || P[0] > 48 ? 1 : .86) * (e.getAttribute('data-px') && window.innerHeight < 700 && w < 600 ? .8 : 1), m = canvas(4, 4).getContext('2d'), lines = [''], color = e.getAttribute('data-ink'); m.font = '700 ' + px + 'px ' + FONT;
  text.split(' ').forEach(function (word) { var i = lines.length - 1, s = lines[i] ? lines[i] + ' ' + word : word; if (lines[i] && m.measureText(s).width > w - px * .4) lines.push(word); else lines[i] = s; });
  var H = px * (lines.length * indic + .5), c = canvas(w * DPR, H * DPR), x = c.getContext('2d'); x.scale(DPR, DPR); lines.forEach(function (l, i) { letters(x, l, w / 2, px * (.94 + i * indic), px, FONT, color, { align: 'center', print: i % 2 ? 'dots' : 'buti', ink: .4 }, DPR); });
  c.style.width = w + 'px'; c.setAttribute('aria-hidden', 'true'); e.innerHTML = ''; e.appendChild(make('span', text, 'unseen')); e.appendChild(c);
}

// ---- small patches that play by themselves ----
export var FIELD = { name: 'fence', n: { l: 6, w: 4 }, answer: 20, plan: [], ideas: [] }, ROWS = { name: 'sow', n: { r: 3, c: 4 }, answer: 12, plan: [], ideas: [] };
export function act(D, c, wait, given, len) { if (c < wait) { D.t = -1; D.given = null; D.good = false; D.keep = 1; return; } D.given = given; D.t = c - wait; D.good = +given === D.job.answer; D.keep = clamp((len - c) / .4, 0, 1); }

// ---- the mistake toy ----
export var SUMS = { sub: [[52, 27], [305, 148], [64, 38], [500, 263], [71, 46]], add: [[47, 38], [586, 257], [68, 75], [29, 6]], mul: [[36, 4], [24, 13], [70, 8], [47, 8]], div: [[612, 6], [84, 4], [96, 8], [420, 7]] }, SG = { add: '+', sub: '−', mul: '×', div: '÷' }, toyAt = { op: 'sub', i: 0 };
export function toy() {
  var s = SUMS[toyAt.op][toyAt.i % SUMS[toyAt.op].length], a = s[0], b = s[1], right = solve([[toyAt.op, a, b]]), box = $('tries'), seen = {}, list = [];
  $('ta').textContent = a; $('tb').innerHTML = '<em>' + SG[toyAt.op] + '</em>' + b; $('tv').value = ''; $('found').innerHTML = ''; box.innerHTML = '';
  Object.keys(BUGS[toyAt.op]).forEach(function (id) { var v; try { v = BUGS[toyAt.op][id](a, b); } catch (e) { return; } if (v == null || v === right || v < 0 || v > 99999 || v !== v || seen[v]) return; seen[v] = 1; var m = readMistake([[toyAt.op, a, b]], v, []); if (m && explain(m, {})) list.push([v, m.op + m.id, m.w]); });
  var kinds = {}, shown = 0; list.sort(function (p, q) { return q[2] - p[2]; }).forEach(function (q) { var k = explain(readMistake([[toyAt.op, a, b]], q[0], []), {}); if (kinds[k] || shown > 3) return; kinds[k] = 1; shown++; var e = make('button', q[0]); e.setAttribute('data-touch', ''); on(e, 'click', function () { $('tv').value = q[0]; tell(); }); box.appendChild(e); });
  var more = make('button', '↻'); more.setAttribute('aria-label', t('wrongAgain')); on(more, 'click', function () { snd.wake(); snd.press(); toyAt.i++; toy(); }); box.appendChild(more);
}
export function tell() {
  var s = SUMS[toyAt.op][toyAt.i % SUMS[toyAt.op].length], v = $('tv').value.replace(/\D/g, ''), f = $('found'); if (!v) return; snd.wake(); v = +v; f.className = ''; void f.offsetWidth; f.className = 'pop';
  if (v === solve([[toyAt.op, s[0], s[1]]])) { f.textContent = t('wrongRight'); snd.pluck(5); return; }
  var m = readMistake([[toyAt.op, s[0], s[1]]], v, []), e = m && explain(m, {}); f.textContent = e || t('wrongNo', { v: v }); if (e) { snd.pluck(2); snd.pluck(4, .1); } else snd.off();
}

// ---- 117 years of rain, one thread a year ----
export var pick = { place: Math.max(0, PLACES.indexOf('Marathwada')), year: 1972 }, needleX = new Spring(1972, 170, 14), yearsOn = 0, sums = null;
export function years() {
  var cv = $('years'), W = Math.min(1040, cv.parentNode.clientWidth - 24), H = 270, x, i, q = 0, L = 16, R = W - 16, step = (R - L) / (LAST - FIRST + 1), base = H - 34, top = 0, n = monsoon(normal(pick.place)); cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; x = cv.getContext('2d'); x.scale(DPR, DPR);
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
export function toYear(y, dir) { y = clamp(Math.round(y), FIRST, LAST); var k = 0; while (!rainOf(pick.place, y) && k++ < 120) { y += dir || 1; if (y > LAST) { y = LAST; dir = -1; } if (y < FIRST) { y = FIRST; dir = 1; } } if (y !== pick.year) { pick.year = y; snd.stitch(); } needleX.to = y; if (!yearsOn) { yearsOn = 1; requestAnimationFrame(swing); } }
var swingT = 0; function swing(ms) { var dt = Math.min(.04, (ms - swingT) / 1000 || .016); swingT = ms; needleX.step(dt); years(); if (needleX.still()) { needleX.v = needleX.to; yearsOn = 0; years(); } else requestAnimationFrame(swing); }
export function rainTouch() { // the list of places, the arrows and the threads
  PLACES.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (p) { var o = make('option', p[0]); o.value = p[1]; $('place').appendChild(o); }); $('place').value = pick.place;
  on($('place'), 'change', function () { toPlace(+$('place').value); }); on($('before'), 'click', function () { step(-1); }); on($('afterp'), 'click', function () { step(1); });
  function step(d) { var s = $('place'); s.selectedIndex = (s.selectedIndex + d + s.length) % s.length; toPlace(+s.value); }
  var ycv = $('years'), yr = function (x) { var W = parseFloat(ycv.style.width); return FIRST + (x - 16) / (W - 32) * (LAST - FIRST + 1) - .5; }; fingers(ycv, function (x) { snd.wake(); toYear(yr(x)); }, function (x) { toYear(yr(x)); }, function () {}, function () { return true; });
  on(ycv, 'keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 }[e.key]; if (d) { e.preventDefault(); toYear(pick.year + d, d < 0 ? -1 : 1); } });
}
export function toPlace(p) { pick.place = (p + PLACES.length) % PLACES.length; sums = null; if (!rainOf(pick.place, pick.year)) toYear(pick.year, 1); snd.wake(); snd.press(); years(); }

// ---- the pocket ----
export var slide = new Spring(0, 90, 9), pocketOn = 0, pocketT = 0;
export function pocket(ms) {
  var cv = $('phone'), W = 300, H = 330, x = cv.getContext('2d'), dt = Math.min(.04, (ms - pocketT) / 1000 || .016); pocketT = ms;
  if (!pocket.art) { cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var a = pocket.art = canvas(150 * DPR, 260 * DPR), y = a.getContext('2d'); y.scale(DPR, DPR); y.translate(10, 8); piece(y, box(0, 0, 124, 230, 18), '#262124', { w: 5, edge: 0 }, DPR); piece(y, box(9, 20, 106, 172, 6), '#F2B71F', { w: 3, edge: 0 }, DPR); piece(y, oval(62, 211, 9), '#5B6675', { w: 2, edge: 0 }, DPR);
    ['#7A4C30', '#22336B', '#2F6B45', '#A4243D', '#176A70', '#4A2B5C', '#A8D0DE', '#E9A51C', '#B24E2C', '#331631', '#F4EDDC', '#7FB069'].forEach(function (c, i) { y.save(); y.translate(15 + i % 3 * 32, 30 + Math.floor(i / 3) * 39); piece(y, box(0, 0, 29, 35, 2), c, { w: 2.2 }, DPR); y.restore(); });
    var b = pocket.cloth = canvas(W * DPR, 220 * DPR); y = b.getContext('2d'); y.scale(DPR, DPR); y.translate(45, 14); piece(y, smooth([0, 6, 52, 14, 105, 17, 158, 14, 210, 6, 208, 120, 200, 160, 105, 192, 10, 160, 2, 120], true, 7), '#22336B', { w: 7, print: 'stripe', ink: .12, size: 18, edge: '#F2B71F', len: 12, gap: 7 }, DPR); thread(y, run([26, 48, 105, 84, 184, 48], 11, 7), '#F2B71F', 4); }
  slide.step(dt); x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H); x.save(); x.translate(150, 8 + slide.v * 76); x.rotate(-.1 + slide.v * .1); x.drawImage(pocket.art, -75, 0, 150, 260); x.restore(); x.drawImage(pocket.cloth, 0, 118, W, 220);
  if (slide.still()) pocketOn = 0; else requestAnimationFrame(pocket);
}
export function tuckIn(v) { slide.to = v; if (!pocketOn) { pocketOn = 1; requestAnimationFrame(pocket); } }

