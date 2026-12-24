// How it's made: the machinery, running where you can touch it.
import * as snd from './sound.js';
import { V, Spring, clamp, put, ease } from './stage.js';
import { canvas, box, thread, run, weave, mix, DYE } from './cloth.js';
import { needle } from './shapes.js';
import { t, explain } from './words.js';
import { BUGS, readMistake } from './wrong.js';
import { RECORD } from './record.js';
import { rainOf, monsoon, normal, PLACES, FIRST, LAST } from './rain.js';
import { JOBS, makeJob, isRight } from './jobs.js';
import { newLearner, hear, pickSize, level, ability, expect, HARD, SLIP, LUCK } from './learner.js';
import { wording } from './game.js';
import { rng } from './rng.js';
import { Mini, scene, onto } from './mini.js';
import { limited } from './unpick.js';
import { $, each, on, make, act, fingers, FIELD, DPR, FONT } from './parts.js';
import { page, show, inner, scrap } from './kit.js';
import { cloth, parts } from './home.js';

function sheet(cv, W, H) { cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; return cv.getContext('2d'); }
function clean(x, W, H) { x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H); return x; }

// ---- 1. a patch that comes undone ----
var U = { all: 0, p: new Spring(0, 60, 11), W: 0, own: 0, ms: 0, seen: 0 };
function undone(cv) {
  var want = U.all ? Math.round(clamp(U.p.v, 0, 1) * U.all) + '.' + cv.width : ''; if (want && want === U.was) return; U.was = want; // nothing moved, nothing to draw
  var D = U.D, k = U.W * DPR / 1000, x = cv.getContext('2d'); if (!U.L) U.L = limited(x); var L = U.L, at; L.n = 0; L.max = 1e9; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); L.n = 0; L.max = U.all ? Math.round(clamp(U.p.v, 0, 1) * U.all) : 1e9; at = performance.now();
  onto(x, k, 9, function (z) { parts(z, D, k); }); U.ms = performance.now() - at; if (!U.all) U.all = L.n;
  $('nshape').textContent = Math.min(L.max, U.all); if (U.seen++ % 6 === 0) $('nms').textContent = U.ms < 10 ? U.ms.toFixed(1) : Math.round(U.ms);
}
function pullLine() { // the thread under the patch, and the needle on it
  var cv = $('pullthread'), W = U.tw, x = clean(cv.getContext('2d'), W, 74), p = clamp(U.p.v, 0, 1), X = 22 + p * (W - 72); thread(x, run([22, 46, W - 30, 46], 12, 8), 'rgba(140,90,56,.4)', 3.4); if (X > 34) thread(x, run([22, 46, X, 46], 12, 8), DYE.rani, 5.4); x.save(); x.translate(X, 48); x.rotate(-.62 + clamp(U.p.s * .3, -.5, .5)); needle(x, 78); x.restore();
}
function undoTick(now, dt) {
  if (!U.own && !V.calm) { var c = (now - U.t0) % 11; U.p.to = c < 5 ? c / 5 : c < 7.5 ? 1 : c < 9.6 ? 1 - (c - 7.5) / 2.1 : 0; } if (V.calm) { U.p.v = U.p.to; U.p.s = 0; } else U.p.step(dt); undone($('undone')); pullLine(); if (!U.own) $('pull').value = Math.round(U.p.v * 100);
}

// ---- 2. five stops on one thread ----
var T = { cloth: [], W: 0, minis: [] };
function stop(i, cv, now) {
  var W = T.W, x = clean(cv.getContext('2d'), W, W), c = V.calm ? 99 : now % 12.5, u = clamp((c - i * 2.2) / 1.5, 0, 1), lit = V.calm || c > i * 2.2 && c < 12, j, k = W / 200; cv.parentNode.className = lit ? 'on' : '';
  if (i === 1) { T.field.D.keep = 1; T.field.draw(now); return; } var g = T.cloth[i]; if (!g || g.width !== cv.width) { g = T.cloth[i] = canvas(cv.width, cv.width); var q = g.getContext('2d'); q.scale(k * DPR, k * DPR); cloth(q, box(6, 6, 188, 188, 10), i === 2 ? '#A4243D' : i === 3 ? '#331631' : i === 4 ? '#7A4C30' : '#F4EDDC', 4.4); } x.drawImage(g, 0, 0, W, W); x.scale(k, k);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if (i === 0) { x.font = '700 34px ' + FONT; x.fillStyle = '#262124'; x.fillText('6+4+6+4=', 100, 70); x.fillStyle = DYE.rani; x.font = '700 72px ' + FONT; x.fillText(c < .5 && !V.calm ? '' : c < .9 && !V.calm ? '1' : '15', 100, 134); }
  if (i === 2) for (j = 0; j < 42; j++) { var hit = j === 25, on_ = lit && Math.floor(u * 42) >= j; x.fillStyle = hit && u >= 1 ? '#F2B71F' : on_ ? '#F4EDDC' : 'rgba(244,237,220,.3)'; var X = 22 + j % 7 * 23, Y = 32 + Math.floor(j / 7) * 24, s = hit && u >= 1 ? 1.35 : 1; x.fillRect(X + 9 - 9 * s, Y + 9 - 9 * s, 18 * s, 18 * s); }
  if (i === 3) { var r = rng(4); for (j = 0; j < 120; j++) { var a = 20 + r() * 160, b = 26 + r() * 148, stay = a < 96 + r() * 26; x.globalAlpha = stay ? 1 : 1 - .85 * u; x.fillStyle = stay ? '#F2B71F' : '#E9A3C4'; x.beginPath(); x.arc(a, b + (stay ? 0 : u * 26), stay ? 3.6 : 2.6, 0, 7); x.fill(); } x.globalAlpha = 1; }
  if (i === 4) { for (j = 0; j < 12; j++) if (u * 12 > j || V.calm) onto2(x, C_sprout(), 52 + j % 4 * 32, 88 + Math.floor(j / 4) * 40, k); x.font = '700 26px ' + FONT; x.fillStyle = '#F4EDDC'; if (u > .1 || V.calm) x.fillText('3 × 4 = ?', 100, 38); }
}
import { C } from './scenes.js';
function C_sprout() { return C.sprout(120, 1, '#7FB069', 0); }
function onto2(x, s, X, Y, k) { var m = .26; x.drawImage(s.c, X - s.ox * m, Y - s.oy * m, s.w * m, s.h * m); }

// ---- 3. forty-two slips, side by side ----
var W3 = [null, [410, 26], [311, 14], [305, 148]], sumAt = 0, chosen = -1, S3 = [];
function slips() { // on the sum each was first seen in, or all of them on one sum
  var s = W3[sumAt], box_ = $('bugs'); box_.innerHTML = ''; S3 = RECORD.map(function (r) { var a = s ? s[0] : r[1], b = s ? s[1] : r[2], v; try { v = BUGS.sub[r[0]](a, b); } catch (e) { v = null; } return { a: a, b: b, v: v, none: v == null || v !== v || v < 0 || v === a - b }; });
  S3.forEach(function (q, k) { var b = make('button', q.none ? '·' : q.v); if (q.none) { b.disabled = true; b.setAttribute('aria-label', 'This slip changes nothing here'); } else on(b, 'click', function () { chosen = k; snd.wake(); snd.pluck(k % 7); light(); }); box_.appendChild(b); });
  chosen = -1; light(); each('#pickssum button', function (b, k) { b.setAttribute('aria-pressed', k === sumAt); });
}
function light() {
  var c = S3[chosen], n = 0; each('#bugs button', function (b, k) { var hit = c && (W3[sumAt] ? S3[k].v === c.v && !S3[k].none : k === chosen); if (hit) n++; b.className = b.disabled ? 'none' : hit ? 'hit' : c ? 'dim' : ''; });
  $('bugsay').innerHTML = c ? c.a + ' − ' + c.b + ' = <u>' + c.v + '</u><br>' + (explain(readMistake([['sub', c.a, c.b]], c.v, []), {}) || '') + (n > 1 ? ' ' + n + ' slips land here, so it names the commonest.' : '') : 'Real pupils wrote these.';
}

// ---- 4. a thousand imagined learners ----
var K = { kids: null, w: [], n: 0, job: 0, size: 1, W: 0, H: 0, mark: new Spring(3, 60, 9), auto: 0, log: [] };
function nextSum() { K.name = JOBS[K.n * 5 % 12]; K.size = pickSize(K.kids, K.name); var r = 31 + K.n * 17, y = { rain: rainOf(20, 1972), grain: 700, crop: 'millet', turn: 0, place: 20, year: 1972 }, j = makeJob(K.name, K.size, rng(r), y); $('asksum').textContent = wording(j, j.unit ? t(j.unit) : ''); K.mark.to = level(K.kids); }
function afresh() { K.kids = newLearner(7); K.w = K.kids.map(function (k) { return k.w; }); K.n = 0; K.log = []; K.child = null; K.mark.v = level(K.kids); nextSum(); }
function told(right) { hear(K.kids, K.name, K.size, right); K.log.push(right); K.n++; nextSum(); K.show.wake(); snd.wake(); right ? snd.pluck(5) : snd.pluck(1); }
function dots(cv, now, dt) {
  var x = clean(cv.getContext('2d'), K.W, K.H), W = K.W, H = K.H, top = 0, r = rng(3), live = 0, i, base = H - 46; if (V.calm) K.mark.v = K.mark.to; else { K.mark.step(dt); if (!K.mark.still()) live = 1; }
  K.kids.forEach(function (d, i) { var a = K.w[i], b = d.w; if (Math.abs(a - b) > b * .02 + 1e-6 && !V.calm) { K.w[i] = a + (b - a) * Math.min(1, dt * 5); live = 1; } else K.w[i] = b; top = Math.max(top, K.w[i]); });
  var X = function (v) { return 20 + v / 8.5 * (W - 40); };
  for (var g = 0; g < 2; g++) { x.fillStyle = g ? '#F2B71F' : '#E9A3C4'; K.kids.forEach(function (d, i) { var a = Math.sqrt(K.w[i] / top), Y = 40 + r() * (base - 64); if (a > .5 !== !!g) return; x.globalAlpha = .14 + .86 * a; x.beginPath(); x.arc(X(d.t), Y + (1 - a) * 12, (W > 600 ? 1.6 : 1.2) + (W > 600 ? 4 : 3) * a, 0, 7); x.fill(); }); r = rng(3); } x.globalAlpha = 1;
  thread(x, run([14, base, W - 14, base], 11, 7), '#C98F5E', 3); x.font = '700 ' + (W > 600 ? 20 : 15) + 'px ' + FONT; x.fillStyle = '#F4EDDC'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillText('2 + 3', 14, H - 14); x.textAlign = 'right'; x.fillText('4x + 9 = 2x + 37', W - 14, H - 14);
  if (K.child != null) { x.strokeStyle = '#7FB069'; x.lineWidth = 4; x.setLineDash && x.setLineDash([9, 7]); x.beginPath(); x.moveTo(X(K.child), 34); x.lineTo(X(K.child), base); x.stroke(); x.setLineDash && x.setLineDash([]); }
  x.save(); x.translate(X(K.mark.v), base + 2); x.rotate(-1.5708 - .08 + clamp(K.mark.s * .1, -.3, .3)); needle(x, base * .8); x.restore();
  for (i = 0; i < K.log.length; i++) { x.beginPath(); x.arc(W / 2 + (i - (K.log.length - 1) / 2) * Math.min(18, (W - 40) / 24), 14, 5.4, 0, 7); x.fillStyle = K.log[i] ? '#7FB069' : '#DB1F78'; x.fill(); } return live;
}
function oneChild() { // a pretend child with a level we know, so the guess can be marked
  if (K.auto) return; afresh(); var r = rng(Date.now() % 9973); K.child = ability(.12 + r() * .7); var own = {}; JOBS.forEach(function (j) { own[j] = (r() + r() - 1) * .9; }); K.auto = 24; $('playall').textContent = 'Watching'; busy(true);
  (function go() { if (!K.auto) return; var p = LUCK + (1 - SLIP - LUCK) / (1 + Math.exp(-(K.child + own[K.name] - HARD[K.name][K.size]) * 2.6)); told(r() < p); K.auto--; if (K.auto) setTimeout(go, V.calm ? 30 : 300); else { var off = Math.abs(level(K.kids) - K.child); $('asksum').textContent = 'The child was at the green thread. ' + (off < .05 ? 'The needle found it.' : 'The needle is ' + off.toFixed(1) + ' school years away.'); $('playall').textContent = 'Watch another child'; busy(false); } })();
}
function busy(q) { ['gotit', 'missed', 'playall'].forEach(function (i) { $(i).disabled = q; }); }

// ---- 5. every year of rain, woven ----
var S5 = { W: 0, H: 0, h: 0, p: Math.max(0, PLACES.indexOf('Marathwada')), y: 1972, art: null, ratio: [] };
function shade(q) { return q == null ? '#EFE6D0' : q < 1 ? mix('#D9CDB6', '#8F4A1C', clamp((1 - q) / .5, 0, 1)) : mix('#D9CDB6', '#22408F', clamp((q - 1) / .5, 0, 1)); }
function weaveSky() {
  var n = LAST - FIRST + 1, c = S5.art = canvas(S5.W * DPR, S5.H * DPR), x = c.getContext('2d'), w = S5.W * DPR / n, h = S5.h * DPR, p, y; for (p = 0; p < 36; p++) { var u = monsoon(normal(p)); S5.ratio[p] = []; for (y = 0; y < n; y++) { var r = rainOf(p, FIRST + y), q = r ? monsoon(r) / u : null; S5.ratio[p].push(q); x.fillStyle = shade(q); x.fillRect(Math.floor(y * w), Math.round(p * h), Math.ceil(w) + 1, Math.ceil(h)); } }
  x.fillStyle = 'rgba(255,255,255,.2)'; for (p = 0; p < 36; p++) { x.fillRect(0, Math.round(p * h), c.width, Math.max(1, h * .14)); } x.fillStyle = 'rgba(30,10,10,.16)'; for (p = 1; p <= 36; p++) x.fillRect(0, Math.round(p * h) - Math.max(1, h * .14), c.width, Math.max(1, h * .14)); x.fillStyle = x.createPattern(weave(), 'repeat'); x.fillRect(0, 0, c.width, c.height);
}
function sky() {
  var cv = $('skycloth'), x = clean(cv.getContext('2d'), S5.W, S5.H + 24); if (!S5.art) weaveSky(); x.drawImage(S5.art, 0, 0, S5.W, S5.H); var w = S5.W / 117, X = (S5.y - FIRST + .5) * w, Y = (S5.p + .5) * S5.h, r = Math.max(9, S5.h * .95);
  x.fillStyle = 'rgba(255,255,255,.42)'; x.fillRect(0, S5.p * S5.h - 1, S5.W, 1.6); x.fillRect(0, (S5.p + 1) * S5.h - .6, S5.W, 1.6); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = shade(S5.ratio[S5.p][S5.y - FIRST]); x.fill(); x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke(); x.lineWidth = 2.4; x.strokeStyle = DYE.rani; x.beginPath(); x.arc(X, Y, r + 3, 0, 7); x.stroke();
  x.fillStyle = '#6E4630'; x.font = '700 15px ' + FONT; x.textBaseline = 'alphabetic'; [1901, 1930, 1960, 1990, 2017].forEach(function (yr) { x.textAlign = yr === 1901 ? 'left' : yr === 2017 ? 'right' : 'center'; x.fillText(yr, yr === 1901 ? 0 : yr === 2017 ? S5.W : (yr - FIRST + .5) * w, S5.H + 18); });
  var rr = rainOf(S5.p, S5.y), q = S5.ratio[S5.p][S5.y - FIRST]; $('skysay').innerHTML = '<b>' + PLACES[S5.p] + ', ' + S5.y + '</b> ' + (rr ? monsoon(rr) + ' mm from June to September, ' + Math.round(q * 100) + '% of usual' : 'no full record'); $('skygo').className = 'button' + (rr ? '' : ' off'); $('skygo').href = rr ? 'play.html?place=' + encodeURIComponent(PLACES[S5.p]) + '&year=' + S5.y : '#sky';
}
function skyTo(p, y) { p = clamp(p, 0, 35); y = clamp(y, FIRST, LAST); if (p === S5.p && y === S5.y) return; S5.p = p; S5.y = y; S5.show.wake(); snd.stitch(); }

// ---- 6 to 8. checks, choices, weight ----
function crops() { var cv = $('crops'), W = Math.min(340, inner(cv.parentNode)), x = clean(sheet(cv, W, 110), W, 110), X = function (v) { return 22 + (v + .4) / 1.4 * (W - 44); }; thread(x, run([X(-.4), 62, X(1), 62], 11, 7), '#C98F5E', 4); x.textAlign = 'center'; x.font = '700 16px ' + FONT; [[0, 'no match'], [1, 'perfect']].forEach(function (q) { x.fillStyle = 'rgba(244,237,220,.9)'; x.fillRect(X(q[0]) - 1.5, 52, 3, 20); x.textAlign = q[0] ? 'right' : 'center'; x.fillText(q[1], q[0] ? X(1) + 20 : X(0), 96); }); x.textAlign = 'center'; [[-.34, '#E9A3C4'], [.32, '#F2B71F'], [.78, '#7FB069']].forEach(function (q) { x.beginPath(); x.arc(X(q[0]), 62, 11, 0, 7); x.fillStyle = q[1]; x.fill(); x.lineWidth = 3; x.strokeStyle = '#F4EDDC'; x.stroke(); x.font = '700 21px ' + FONT; x.fillText(String(q[0]).replace('-', '−'), X(q[0]), 36); }); }
var TURNS = [['No picture files. Code draws the cloth.', 'A slow phone drops to about 30 pictures a second in two places.'], ['One file you can pass on by hand.', 'It has no spoken lessons. Voices would weigh too much.'], ['It runs in browsers from 2017.', 'The script is longer, and new tricks stay out.'], ['The rain is never changed, only rounded.', 'A dull year gives a dull sum.'], ['No account. Nothing is sent anywhere.', 'We cannot see where people get stuck.'], ['Slips come from a list, so you can check it.', 'A slip nobody listed stays unnamed.']];
function turns() { TURNS.forEach(function (q, i) { var b = make('button', '<span class="card"><span class="face"><b>' + q[0] + '</b></span><span class="face back"><i>It cost</i><b>' + q[1] + '</b></span></span>'); b.setAttribute('aria-pressed', 'false'); on(b, 'click', function () { var o = b.className !== 'over'; b.className = o ? 'over' : ''; b.setAttribute('aria-pressed', o); snd.wake(); snd.swish(); }); $('turns').appendChild(b); }); }
function strips() { var s = window.KB || {}, L = [['Letters, in three scripts', s.letters, '#F4EDDC'], ['The rain', s.rain, '#A9C1EA'], ['The drawings', s.drawings, '#7FB069'], ['The sums and the engine', s.engine, '#F2B71F'], ['The words', s.words, '#E9A3C4']], top = Math.max.apply(0, L.map(function (l) { return l[1]; })), W = inner($('strips')), big = W > 640, L0 = big ? 270 : 0; $('strips').innerHTML = ''; $('kbs').textContent = s.file; L.forEach(function (l) { var d = make('div', '<span>' + l[0] + '</span>'), w = Math.max(20, (W - L0 - 90) * l[1] / top), h = big ? 40 : 34, c = canvas(w * DPR, h * DPR), x = c.getContext('2d'); x.scale(DPR, DPR); cloth(x, box(3, 3, w - 7, h - 9, 4), l[2], 3); c.style.width = w + 'px'; c.style.height = h + 'px'; c.setAttribute('aria-hidden', 'true'); d.appendChild(c); d.appendChild(make('b', l[1] + ' KB')); $('strips').appendChild(d); }); }

export function made() {
  var y = { rain: rainOf(20, 1972), grain: 700, crop: 'millet', turn: 0, place: 20, year: 1972 }, job = makeJob('dance', 2, rng(9), y); U.D = scene('dance', job, { year: y }); U.D.given = String(job.answer); U.D.good = true; U.D.t = 60; U.D.when = 9; U.t0 = performance.now() / 1000; afresh();
  each('#trip canvas', function (c, i) { T.minis.push(c); });
  page({ size: function () {
    var cv = $('undone'); U.W = Math.floor(cv.parentNode.clientWidth); cv.width = cv.height = U.W * DPR; cv.style.width = cv.style.height = U.W + 'px'; U.p.v = U.all ? U.p.v : 1; undone(cv); U.p.v = U.own ? U.p.v : 0; if (V.calm) { U.p.to = U.p.v = 1; } U.tw = Math.min(520, $('pull').parentNode.clientWidth); sheet($('pullthread'), U.tw, 74); $('pull').style.width = U.tw + 'px';
    T.W = Math.floor(T.minis[0].parentNode.clientWidth); if (window.innerWidth < 700) T.W = Math.round(window.innerWidth * .3); T.W = Math.min(T.W, 210); T.minis.forEach(function (c, i) { if (i === 1) T.field = new Mini(c, T.W, DPR, scene('fence', FIELD), function (D, now) { act(D, V.calm ? 5 : now % 12.5, 2.4, '15', 12.5); return 0; }); else sheet(c, T.W, T.W); });
    K.W = Math.min(1060, inner($('swarm').parentNode)); K.H = window.innerWidth < 700 ? 300 : 360; sheet($('swarm'), K.W, K.H); S5.W = Math.min(1100, inner($('skycloth').parentNode)); S5.h = window.innerWidth < 700 ? 9 : window.innerHeight < 760 ? 11 : 13; S5.H = 36 * S5.h; S5.art = null; sheet($('skycloth'), S5.W, S5.H + 24); [K, S5].forEach(function (q) { if (q.show) q.show.wake(); }); crops(); strips();
  } });
  show($('undone'), undoTick); if (V.calm) pullLine(); on($('pull'), 'input', function () { U.own = 1; U.p.to = +$('pull').value / 100; snd.wake(); snd.stitch(); if (V.calm) undoTick(9, .1); });
  T.minis.forEach(function (c, i) { show(c, function (now) { stop(i, c, now); }); });
  W3.forEach(function (s, i) { var b = make('button', s ? s[0] + ' − ' + s[1] : 'Each on its own sum'); b.setAttribute('data-touch', ''); on(b, 'click', function () { sumAt = i; snd.wake(); snd.press(); slips(); }); $('pickssum').appendChild(b); }); slips();
  K.show = show($('swarm'), function (now, dt) { return dots($('swarm'), now, dt); }, 1); on($('gotit'), 'click', function () { fresh24(); told(true); }); on($('missed'), 'click', function () { fresh24(); told(false); }); on($('playall'), 'click', oneChild);
  function fresh24() { if (K.log.length >= 24 || K.child != null) afresh(); }
  S5.show = show($('skycloth'), sky, 1); var cv = $('skycloth'), pickAt = function (x, y) { snd.wake(); skyTo(Math.floor(y / S5.h), FIRST + Math.floor(x / S5.W * 117)); }; fingers(cv, pickAt, pickAt, function () {}, function () { return false; });
  if (matchMedia('(hover:hover)').matches) on(cv, 'mousemove', function (e) { var r = cv.getBoundingClientRect(); pickAt(e.clientX - r.left, e.clientY - r.top); });
  on(cv, 'keydown', function (e) { var d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0], PageUp: [0, -10], PageDown: [0, 10] }[e.key]; if (d) { e.preventDefault(); skyTo(S5.p + d[0], S5.y + d[1]); } });
  var t0 = performance.now(), n = RECORD.filter(function (r) { return BUGS.sub[r[0]](r[1], r[2]) === r[3]; }).length, ms = performance.now() - t0; $('match').textContent = n + ' of ' + RECORD.length; $('matchsay').textContent = 'land on the answer that was written down. This page just ran them again' + (ms >= .1 ? ', in ' + ms.toFixed(1) + ' ms.' : '.');
  turns();
}
