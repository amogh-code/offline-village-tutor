// One village year: twelve patches, two sums each, and the quilt they make.
import { V, mount, size, forget, look, grab, drag, drop, brush, tick, isPulled, poke, cloth, letters, quilting, clamp, ease } from './stage.js';
import { canvas, seam, thread, run, box, piece, DYE, mix } from './cloth.js';
import { SCENES, GROUND, ORDER, ready, label } from './scenes.js';
import { needle } from './shapes.js';
import { JOBS, MONTHS, makeJob, isRight, readJob, value } from './jobs.js';
import { rainOf, monsoon, normal, PLACES, FIRST, LAST } from './rain.js';
import { CROPS, grow } from './crop.js';
import { newLearner, hear, pickSize } from './learner.js';
import { method } from './method.js';
import { rng } from './rng.js';
import { t, explain, lang, VOICE } from './words.js';
import { onto, scene, edge } from './mini.js';
import * as hero from './hero.js';
import * as snd from './sound.js';

function $(id) { return document.getElementById(id); }
var G = null, mode = 'hero', D = null, back = null, now = 0, lastT = 0, sheets = [], cam = { x: 0, y: 0, z: 1 }, from = null, to = null, camAt = 0, camFor = 1, camThen = null, flip = null, sew = 0, typed = '', rect = { x: 0, y: 0, s: 300 }, quilt = null, wait = [], looping = false, flutter = 0, U = 1000, SASH = 92, RIM = 120;

// ---- the quilt ----
function grid() { return V.w < V.h ? [3, 4] : [4, 3]; }
function spot(i) { var c = grid()[0]; return [RIM + (i % c) * (U + SASH), RIM + Math.floor(i / c) * (U + SASH)]; }
function whole() { var g = grid(); return [RIM * 2 + g[0] * (U + SASH) - SASH, RIM * 2 + g[1] * (U + SASH) - SASH + 40]; }
function aim(i) { var p = spot(i), z = rect.s / U; return { x: rect.x - p[0] * z, y: rect.y - p[1] * z, z: z }; }
function ending() { var e = $('end'), was = e.hidden, h; e.hidden = false; h = e.offsetHeight; e.hidden = was; return Math.min(h, V.h * .55); } // how much the last words need
function far() { var q = whole(), top = mode === 'end' ? 20 : 54, room = V.h - top - (mode === 'end' ? V.w > V.h ? 0 : ending() + 10 : 60), wide = V.w > V.h, W = V.w - 24; if (wide && mode === 'end') { W = V.w - 380; room = V.h - 60; top = 30; } var z = Math.min(W / q[0], room / q[1]); return { x: (wide && mode === 'end' ? 16 + (W - q[0] * z) / 2 : (V.w - q[0] * z) / 2), y: top + (room - q[1] * z) / 2, z: z }; }
function fly(target, secs, then) { from = { x: cam.x, y: cam.y, z: cam.z }; to = target; camAt = now; camFor = V.calm ? .01 : secs; camThen = then; }
function moveCam() {
  if (!to) return; var p = clamp((now - camAt) / camFor, 0, 1), e = ease(p), z = from.z * Math.pow(to.z / from.z, e), f = Math.abs(to.z - from.z) < 1e-6 ? e : (z - from.z) / (to.z - from.z);
  cam.z = z; cam.x = from.x + (to.x - from.x) * f; cam.y = from.y + (to.y - from.y) * f;
  if (p >= 1) { cam = to; to = null; var g = camThen; camThen = null; if (g) g(); }
}
function rainStitches(x, i, w) { // one blue stitch for every centimetre that fell that month
  var n = Math.round(G.rain[MONTHS[i]] / 10), per = Math.max(24, Math.ceil(n / 4)), gap = Math.min(24, w / per), seg = [], k, L = gap * .62; if (n <= per) per = n || 1;
  for (k = 0; k < n; k++) { var r = Math.floor(k / per), c = k % per; seg.push(c * gap, r * 17, c * gap + L, r * 17); } if (seg.length) thread(x, seg, '#2C5FB3', 5.2);
}
function strip(x, i, k) { // what is written on the sash under patch i
  var name = t('months')[(MONTHS[i] + 7) % 12]; x.save(); x.fillStyle = DYE.neel; x.font = '700 44px ' + V.font; x.textBaseline = 'middle'; x.fillText(name, 4, 46); var w = x.measureText(name).width + 26; x.translate(w, 24); rainStitches(x, i, U - w - 10); x.restore();
}
function sheet(i, k) { // a finished patch, or the chalk waiting for one
  var c = canvas(U * k, U * k), x = c.getContext('2d'), j; x.scale(k, k);
  if (sheets[i]) { x.drawImage(sheets[i], 0, 0, U, U); return c; }
  x.fillStyle = mix(GROUND[JOBS[i]], '#F4EDDC', .72); x.fillRect(0, 0, U, U);
  thread(x, run([90, 90, 910, 910], 60, 46).concat(run([910, 90, 90, 910], 60, 46)), 'rgba(255,255,255,.75)', 9); seam(x, U, 'rgba(255,255,255,.8)', k);
  x.fillStyle = '#F4EDDC'; x.globalAlpha = .9; x.beginPath(); x.arc(500, 500, 205, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = mix(GROUND[JOBS[i]], '#241C1E', .25); x.font = '700 ' + 96 + 'px ' + V.font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t('months')[(MONTHS[i] + 7) % 12], 500, 508); return c;
}
function makeQuilt(k) {
  var q = whole(), c = canvas(q[0] * k, q[1] * k), x = c.getContext('2d'), i, p; x.scale(k, k);
  piece(x, box(14, 14, q[0] - 28, q[1] - 28, 20), '#C23B3F', { w: 14, print: 'buti', size: 88, ink: .4, printColor: '#F2B71F' }, k);
  piece(x, box(RIM - 56, RIM - 56, q[0] - RIM * 2 + 112, q[1] - RIM * 2 + 112, 8), '#F4EDDC', { w: 10, edge: '#C98F5E' }, k);
  for (i = 0; i < 12; i++) { p = spot(i); x.save(); x.translate(p[0], p[1]); x.drawImage(sheet(i, k), 0, 0, U, U); x.translate(0, U); strip(x, i, k); x.restore(); }
  return c;
}
function drawQuilt() {
  var q = whole(), c = V.ctx; look(0, 0, 1); cloth(DYE.haldi, 0, 0, V.w, V.h, 1); look(cam.x, cam.y, cam.z);
  if (!quilt) quilt = makeQuilt(Math.min(1400 / q[0], .5));
  if (flutter && !V.calm) { var n = 36, w = quilt.width / n, a = 26 * Math.min(1, now - flutter); for (var i = 0; i < n; i++) { var f = i / n, y = Math.sin(now * 1.7 + f * 7) * a * (.3 + f * .7), sh = Math.cos(now * 1.7 + f * 7); c.drawImage(quilt, i * w, 0, w, quilt.height, q[0] * f, y, q[0] / n + 2, q[1]); c.fillStyle = sh > 0 ? 'rgba(20,6,10,' + sh * .1 + ')' : 'rgba(255,255,255,' + -sh * .07 + ')'; c.fillRect(q[0] * f, y + 14, q[0] / n + 1, q[1] - 28); } }
  else { c.fillStyle = 'rgba(24,8,12,.25)'; c.fillRect(34, 40, q[0] - 40, q[1] - 30); c.drawImage(quilt, 0, 0, q[0], q[1]); }
}

// ---- the patch being sewn ----
function scenery(name) { var k = V.K, c = canvas(U * k, U * k), x = c.getContext('2d'); x.scale(k, k); SCENES[name].back(x, D, k); return c; }
function start(name, more) {
  D = { n: {}, job: null, given: null, ans: 0, t: -1, keep: 1, good: false, help: false, helpAt: 0, year: G, when: now, at: now, unit: '', words: { months: t('months') }, scene: name }; for (var k in more) D[k] = more[k];
  D.step = 0; back = scenery(name);
}
function paint(x, scale) { // the live patch, in patch units
  D.when = now; ready(D.scene, D); x.drawImage(back, 0, 0, U, U); x.save(); x.beginPath(); x.rect(0, 0, U, U); x.clip(); SCENES[D.scene].draw(D); x.restore();
}
function drawPatch(dt) {
  if (!D) return; var p = spot(G.m), z = cam.z, fx = 1; 
  if (D.t >= 0 && D.keep === 1) D.t += dt; if (D.undo) { D.keep = Math.max(0, 1 - (now - D.undo) / .55); if (D.keep === 0) { D.undo = 0; D.keep = 1; D.t = -1; D.given = null; D.good = false; } }
  if (flip) { var f = (now - flip.at) / .5; if (f >= .5 && flip.go) { flip.go(); flip.go = null; } fx = Math.max(.02, Math.abs(Math.cos(Math.min(1, f) * 3.1416))); if (f >= 1) flip = null; }
  var w = rect.s * fx; look(cam.x + p[0] * z + U * z * (1 - fx) / 2, cam.y + p[1] * z, z); V.ctx.save(); V.ctx.scale(fx, 1); paint(V.ctx); V.ctx.restore();
  look(cam.x + p[0] * z, cam.y + p[1] * z, z); var e = edging(), n = e.length / 4, d = sew ? clamp((now - sew) / 1.3, 0, 1) : 0, m = Math.floor(n * d);
  if (fx > .98) { thread(V.ctx, e, 'rgba(255,255,255,.8)', 6, m); if (m) thread(V.ctx, e, DYE.rani, 9, 0, m); if (sew && d < 1 && m) { V.ctx.save(); V.ctx.translate(e[m * 4 - 2], e[m * 4 - 1]); V.ctx.rotate(-.7); V.ctx.translate(0, 0); needle(V.ctx, 210); V.ctx.restore(); if (Math.floor((now - dt - sew) * 16) !== Math.floor((now - sew) * 16)) snd.stitch(); } }
  V.ctx.save(); V.ctx.translate(0, U); V.ctx.fillStyle = '#F4EDDC'; V.ctx.fillRect(-4, 3, U + 8, SASH - 6); strip(V.ctx, G.m, z); V.ctx.restore();
}
var edging = edge;

// On a laptop the pointer is a needle, and this is its thread.
var tail = { x: 0, y: 0, on: 0, p: null };
function drawTail(dt) {
  if (!tail.on || V.calm || mode !== 'play') { tail.p = null; return; } var i, j, n = 12, L = 11, p = tail.p, ex = tail.x + 30, ey = tail.y - 25;
  if (!p) { p = tail.p = []; for (i = 0; i < n; i++) p.push([ex, ey + i * L, ex, ey + i * L]); }
  for (i = 1; i < n; i++) { var q = p[i], vx = (q[0] - q[2]) * .965, vy = (q[1] - q[3]) * .965; q[2] = q[0]; q[3] = q[1]; q[0] += vx; q[1] += vy + 900 * dt * dt; }
  for (j = 0; j < 6; j++) { p[0][0] = ex; p[0][1] = ey; for (i = 1; i < n; i++) { var a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy) || 1, f = (d - L) / d * (i === 1 ? 1 : .5); b[0] -= dx * f; b[1] -= dy * f; if (i > 1) { a[0] += dx * f; a[1] += dy * f; } } }
  look(0, 0, 1); var c = V.ctx; for (j = 0; j < 2; j++) { c.beginPath(); c.moveTo(p[0][0], p[0][1] + (j ? 0 : 3)); for (i = 1; i < n - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1] + (j ? 0 : 3), (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2 + (j ? 0 : 3)); c.lineCap = 'round'; c.strokeStyle = j ? DYE.rani : 'rgba(24,8,12,.3)'; c.lineWidth = 3.6; c.stroke(); }
}

// ---- the loop ----
export function loop(ms) {
  if (!looping) return; requestAnimationFrame(loop); var s = ms / 1000, dt = Math.min(.05, Math.max(.001, s - lastT)); lastT = s; now += dt; V.now = now;
  tick(dt); for (var i = wait.length - 1; i >= 0; i--) if (now >= wait[i][0]) { var g = wait[i][1]; wait.splice(i, 1); g(); }
  pace(ms);
  if (mode === 'hero') { hero.draw(now, dt); fresh = 1; }
  else {
    // while one patch is being sewn, the quilt behind it does not change, so only the patch is painted
    var still = mode === 'play' && D && !to && !flip && !tail.on && !tail.p && !isPulled() && !(sew && now - sew < 1.4); moveCam(); if (!still || fresh) drawQuilt(); fresh = !still; if (D && mode !== 'end') drawPatch(dt); drawTail(dt);
  }
}
var fresh = 1, slow = 0, seen = 0, spent = 0, lastMs = 0;
function pace(ms) { // a phone that cannot keep up gets fewer pixels, not fewer frames
  var gap = ms - lastMs, mean; lastMs = ms; if (gap > 250 || gap <= 0) return; seen++; spent += gap; if (gap > 21) slow++;
  if (seen < 18) return; mean = spent / seen; if (slow > 12 && V.cap > 1 && V.d > 1 && !to) { V.cap = Math.max(1, Math.min(V.cap, V.d) * (mean > 40 ? .55 : mean > 28 ? .7 : .85)); if (loop.onSlow) loop.onSlow(V.cap); resize(); } seen = slow = spent = 0;
}
export function run_(on) { if (on === looping) return; looping = on; if (on) { lastT = performance.now() / 1000; requestAnimationFrame(loop); } }
function after(s, g) { wait.push([now + (V.calm ? Math.min(s, .6) : s), g]); }

export function resize() {
  var w = $('stage').clientWidth || window.innerWidth, h = mode === 'hero' ? Math.max(420, $('stage').clientHeight || window.innerHeight) : window.innerHeight; size(w, h); forget();
  if (mode === 'hero') { hero.layout(t('pull')[0], t('pull')[1]); hero.keepSewn(); return; }
  var wide = w > h * 1.08, bar = 46, s;
  if (wide) { s = Math.min(h - bar - 34, w * .58); rect = { s: s, x: Math.max(58, (w - s - Math.min(560, w * .42)) / 2 - 8), y: bar + (h - bar - s - s * .09) / 2 }; }
  else { s = Math.min(w - 16, (h - bar - (w < 260 ? 128 : h <= 700 ? 330 : h <= 800 ? 366 : 404)) / 1.096); rect = { s: s, x: (w - s) / 2, y: bar }; }
  V.K = s / U * V.d; quilt = null; fresh = 1; if (D && G) { back = scenery(D.scene); }
  var p = $('panel'); if (wide) { p.style.left = rect.x + s + 22 + 'px'; p.style.top = bar + 4 + 'px'; p.style.width = Math.min(560, w - rect.x - s - 40) + 'px'; p.style.height = h - bar - 24 + 'px'; } else { p.style.left = '0'; p.style.width = w + 'px'; p.style.top = bar + s + s * .096 + 'px'; p.style.height = h - (bar + s + s * .096) + 'px'; }
  document.body.className = document.body.className.replace(/ ?wide/, '') + (wide ? ' wide' : '');
  if (mode !== 'hero' && !to) cam = mode === 'end' || mode === 'over' ? far() : aim(G.m); else if (to) { to = mode === 'end' ? far() : aim(G.m); }
}

// ---- playing ----
export function begin(place, year, old) {
  snd.wake(); snd.press(); var r = rainOf(place, year); G = { place: place, year: year, rain: r, crop: 'millet', grain: 700, m: 0, turn: 0, heard: [], done: [], seed: place * 1000 + year + (Date.now() % 997), log: [], kids: newLearner(7), pulled: 0 };
  sheets = []; quilt = null; D = null; near = -1; flutter = 0; sew = 0; flip = null; wait = []; mode = 'over'; document.body.className = 'playing' + (document.body.className.indexOf('mouse') >= 0 ? ' mouse' : ''); if (window.Amogh && Amogh.tuck) Amogh.tuck(true); $('end').hidden = true; $('play').hidden = false; panel('none'); resize(); cam = far(); to = null; bar(); window.scrollTo(0, 0); run_(true);
  if (old) { ['seed', 'crop', 'chosen', 'm', 'turn', 'heard', 'done', 'log', 'pulled', 'grain', 'reaped'].forEach(function (k) { G[k] = old[k]; }); G.lastAnswer = old.last; G.lastSize = old.sizes[0]; G.lastFirst = old.sizes[1]; G.heard.forEach(function (h) { hear(G.kids, h[0], h[1], h[2]); }); G.done.forEach(function (d, i) { if (d) sheets[i] = photo(lastOf(d, i), Math.min(.4, V.K)); }); quilt = null; bar(); }
  after(V.calm ? .2 : 1.1, function () { mode = 'play'; month(1); fly(aim(G.m), 1.2); snd.swish(); });
}
export function single(name) { // one patch on its own: two sums, nothing saved
  begin(PLACES.indexOf('Marathwada'), 1972); G.single = name; G.chosen = 1; G.crop = 'millet'; G.m = JOBS.indexOf(name); var c = {}; ORDER.forEach(function (k) { c[k] = grow(k, G.rain); }); G.reaped = c; G.kids = newLearner(7); bar();
}
export function leave() { snd.hush(); mode = 'hero'; D = null; wait = []; to = null; tail.on = 0; document.body.className = document.body.className.indexOf('mouse') >= 0 ? 'mouse' : ''; $('play').hidden = $('end').hidden = true; if (window.Amogh && Amogh.tuck) Amogh.tuck(false); resize(); hero.reset(true); $('go').hidden = false; }
function bar() { $('when').innerHTML = ''; $('when').textContent = G.single ? t('months')[G.m] : PLACES[G.place] + ' ' + G.year; var d = $('dots'), h = '', i; for (i = 0; i < 12; i++) h += '<i class="' + (i < G.m && !G.single ? 'on' : i === G.m ? 'at' : '') + '"></i>'; d.innerHTML = h; d.setAttribute('aria-label', (G.m + 1) + ' / 12'); }
function month(first) {
  sew = 0; if (!first) G.turn = 0; bar();
  if (G.m === 0 && !G.chosen) { start('choose', { names: ORDER.map(function (k) { return t(k); }), pick: null }); panel('choose'); return; }
  if (G.m === 4 && !G.reaped) { var c = {}; ORDER.forEach(function (k) { c[k] = grow(k, G.rain); }); G.reaped = c; G.grain = Math.max(40, Math.round(c[G.crop] * CROPS[G.crop].full * .4)); start('harvest', { crops: c, at: now + .8 }); panel('go', t('full', { crop: t(G.crop), p: Math.round(c[G.crop] * 100) }), next); return; }
  next();
}
function next() { if (D && D.scene !== JOBS[G.m] || D && D.t >= 0) { flip = { at: now, go: setJob }; snd.swish(); } else setJob(); }
function setJob() {
  var name = JOBS[G.m], z = pickSize(G.kids, name), seed = G.seed + G.m * 31 + G.turn * 7; if (G.turn && z === G.lastSize && z < 3 && G.lastFirst) z++;
  var job, tries = 0; do job = makeJob(name, z, rng(seed + tries * 97), G); while (tries++ < 20 && G.turn && String(job.answer) === G.lastAnswer); G.nextAnswer = String(job.answer); G.rec = { name: name, size: z, seed: seed + (tries - 1) * 97, turn: G.turn }; G.lastSize = z; start(name, { n: job.n, job: job, ans: job.answer, unit: job.unit ? t(job.unit) : '' }); G.tries = 0; typed = ''; ask(); panel('ask'); show();
}
export function question() {
  return D && D.job ? wording(D.job, D.unit) : '';
}
export function wording(j, unit) { // a job, put into words
  var n = {}, k, mo = t('months'), nm = function (m) { return mo[(m + 7) % 12]; }, key = j.name; for (k in j.n) n[k] = j.n[k];
  n.u = n.g = unit; n.e = '₹' + n.each; if (key === 'rain') { n.m1 = nm(n.m1); n.m2 = nm(n.m2); if (n.c != null) { n.m3 = nm(n.m3); key = 'rain3'; } }
  if (key === 'level') n.m = nm(n.m); if (key === 'well' && j.sign) key = 'well2'; if (key === 'dance' && n.all) key = 'dance2';
  if (key === 'roti') { if (j.frac) { key = 'roti2'; n.f = n.a + '/' + n.b; n.g = n.c + '/' + n.d; } else n.f = n.t + '/' + n.d; }
  return t(key, n);
}
function pretty(s) { return s.replace(/(\d+)\/(\d+)/g, '<span class="fr"><b>$1</b><b>$2</b></span>').replace(/(^|[^>\d])([₹−]?\d[\d.]*)(?![^<]*<\/b>)/g, '$1<b>$2</b>'); }
function ask() { $('q').innerHTML = pretty(question()); $('say').hidden = !snd.voiceFor(VOICE[lang()]); }
function show() { var a = $('ans'), s = label(typed); a.innerHTML = typed ? pretty2(s) : '<i></i>'; a.className = typed ? 'full' : ''; }
function pretty2(s) { var i = s.indexOf('/'); return i < 0 ? s : '<span class="fr"><b>' + s.slice(0, i) + '</b><b>' + (s.slice(i + 1) || '&nbsp;') + '</b></span>'; }
export function key(k) {
  if ($('play').hidden) return; if (k === 'Enter' || k === 'ok') { var g = $('next'); if (!$('slip').hidden && !g.hidden) { g.click(); return; } }
  if (!D || !D.job || D.t >= 0 || $('keys').hidden || flip && flip.go) return;
  if (k === 'back') typed = typed.slice(0, -1); else if (k === '-') { if (D.job.sign) typed = typed[0] === '-' ? typed.slice(1) : '-' + typed; } else if (k === '/') { if (D.job.frac && typed && typed.indexOf('/') < 0) typed += '/'; }
  else if (k === 'ok' || k === 'Enter') { submit(); return; } else if (typed.replace(/[^0-9]/g, '').length < 5) { if (typed === '0') typed = ''; typed += k; }
  snd.press(); buzz(7); show(); poke(rect.x + rect.s * .5, rect.y + rect.s * .9, 0, 5);
}
function submit() {
  if (!typed || typed === '-' || /\/$/.test(typed) || /\/0+$/.test(typed)) { $('ans').className = 'no'; setTimeout(function () { show(); }, 350); return; }
  var ok = isRight(D.job, typed); D.given = typed; D.t = 0; D.good = ok; G.tries++; if (G.tries === 1) { hear(G.kids, D.job.name, D.job.size, ok); G.heard.push([D.job.name, D.job.size, ok]); G.lastFirst = ok; } 
  panel('watch'); snd.wake(); noises(D); var d = SCENES[D.scene].dur(D);
  after(d + .15, function () { ok ? snd.good() : snd.off(); buzz(ok ? [12, 60, 12] : 60); }); after(d + (ok ? .55 : .8), ok ? right : wrong);
}
function noises(D) { var n = D.scene, i, many = clamp(Math.round(value(D.given)), 1, 26), d = SCENES[n].dur(D); for (i = 0; i < many; i++) (function (i) { after(i / many * d * .9, function () { if (n === 'bazaar' || n === 'loan') snd.clink(i); else if (n === 'rain' || n === 'level' || n === 'well') { if (i % 2 === 0) snd.plop(i); } else if (n === 'fence' || n === 'tree') snd.stitch(); else if (n === 'dance') { if (i % 2 === 0) snd.pluck(i % 6, 0, .12); } else snd.press(); }); })(i); }
function right() { var c = t('fits'); G.log.push(G.tries); panel('go', c[(G.log.length + G.m) % c.length], done, 'good'); }
function wrong() {
  var j = D.job, m = readJob(j, typed), n = {}, k, short = value(D.given) < value(j.answer), line; for (k in j.n) n[k] = j.n[k]; n.each = '₹' + n.each; line = explain(m, n);
  var s = '<p class="big">' + t(short ? 'short' : 'over') + '</p>'; if (line) s += '<p class="why">' + pretty(line) + '</p>'; s += work(m);
  if (G.tries < 2) panel('slip', s, unpick, 'bad', t('unpick')); else panel('slip', s, showMe, 'bad', t('show'));
}
// Their own working, written the way they wrote it.
function work(m) { if (!m || !m.op || m.op === 'fact' || m.a == null) return ''; var S = { add: '+', sub: '−', mul: '×', div: '÷' }[m.op]; return '<p class="sum">' + m.a + ' ' + S + ' ' + m.b + ' = <u>' + m.got + '</u></p>'; }
function unpick() { snd.rip(); G.pulled++; D.undo = now; D.help = true; D.helpAt = now; typed = ''; panel('ask'); ask(); show(); }
function showMe() {
  snd.rip(); G.pulled++; D.undo = now; D.help = true; D.helpAt = now; var l = method(D.job), h = '', i; for (i = 0; i < l.length; i++) h += '<p class="step" style="animation-delay:' + (.25 + i * .55) + 's">' + pretty2s(l[i][0]) + ' = <b>' + pretty2s(l[i][1]) + '</b></p>';
  for (i = 0; i < l.length; i++) (function (i) { after(.3 + i * .55, function () { snd.pluck(i, 0, .2); }); })(i);
  after(.7 + l.length * .55, function () { D.given = String(D.job.answer); D.t = 0; D.good = true; noises(D); }); G.log.push(3); panel('slip', '<div class="steps">' + h + '</div>', done, 'good', t('go'));
}
function pretty2s(s) { return String(s).replace(/(\d+)\/(\d+)/g, '<span class="fr"><b>$1</b><b>$2</b></span>'); }
function done() {
  wait = []; if (D.job && D.t < 0) { D.given = String(D.job.answer); D.t = 5; D.good = true; D.undo = 0; D.keep = 1; }
  G.lastAnswer = G.nextAnswer; if (G.turn === 0) { G.turn = 1; save(); next(); return; } G.done[G.m] = G.rec;
  if (JOBS[G.m] === 'loan') { G.lastLoan = D.n; flip = { at: now, go: function () { D = debt(G.lastLoan); D.at = now + .3; back = scenery('debt'); } }; snd.swish(); panel('go', t('owe', { p: D.n.p }), close); return; }
  close();
}
function close() { // sew the patch down, stand back, move on
  panel('none'); sew = now; D.at = Math.min(D.at, now - 9); after(1.4, function () {
    if (G.single) { snd.finish(); snap(); panel('go', t('oneDone'), function () { begin(G.place, G.year); }, 'good', t('wholeYear')); return; }
    snd.finish(); snap(); G.m++; G.turn = 0; if (G.m > 11) { box_.set(''); G.m = 11; bar(); finale(); return; } save(); bar();
    var i = G.m - 1; G.m = i; fly(far(), 1, function () { after(.45, function () { G.m = i + 1; D = null; month(); fly(aim(G.m), 1.1); snd.swish(); }); });
  });
}
function photo(D, k) { // a finished patch, drawn once
  var c = canvas(U * k, U * k), x = c.getContext('2d'); D.keep = 1; D.undo = 0; if (D.job) { D.given = String(D.job.answer); D.good = true; D.t = 60; } D.when = D.at + 9;
  onto(x, c.width / U, 2, function (x, k) { ready(D.scene, D); SCENES[D.scene].back(x, D, k); SCENES[D.scene].draw(D); thread(x, edging(), DYE.rani, 9); }); return c;
}
function snap() { sheets[G.m] = photo(D, Math.min(.62, V.K)); quilt = null; back = scenery(D.scene); }
function lastOf(rec, i) { // rebuild a finished patch from what was saved
  var turn = G.turn; G.turn = rec.turn; var job = makeJob(rec.name, rec.size, rng(rec.seed), G); G.turn = turn;
  if (rec.name === 'loan') return debt(job.n); var D = scene(rec.name, job, { year: G, unit: job.unit ? t(job.unit) : '' }); return D;
}
function debt(n) { return scene('debt', null, { year: G, names: [t('lender'), t('bank')], owe: { p: n.p, r: n.k * 100 / n.each } }); }
export function sample(k) { // a whole finished quilt, for the start screen
  var was = [G, sheets, V.w, V.h], i, c; G = { place: 20, year: 1972, rain: rainOf(20, 1972), crop: 'millet', grain: 700, turn: 1 }; sheets = []; if (V.h > V.w) { V.w = 900; V.h = 1200; }
  for (i = 0; i < 12; i++) sheets[i] = photo(lastOf({ name: JOBS[i], size: [1, 2, 1, 2, 1, 1, 2, 2, 1, 2, 2, 2][i], seed: 40 + i, turn: i === 1 ? 0 : 1 }, i), k);
  c = makeQuilt(k); G = was[0]; sheets = was[1]; V.w = was[2]; V.h = was[3]; return c;
}

// ---- saving: the year is remembered after every sum ----
var box_ = { get: function () { return null; }, set: function () {} };
export function store(b) { box_ = b; }
function save() { if (G.single) return; var s = { v: 1, place: G.place, year: G.year, seed: G.seed, crop: G.crop, chosen: G.chosen, m: G.m, turn: G.turn, heard: G.heard, done: G.done, log: G.log, pulled: G.pulled, grain: G.grain, reaped: G.reaped, last: G.lastAnswer, sizes: [G.lastSize, G.lastFirst] }; box_.set(JSON.stringify(s)); }
export function saved() { try { var s = JSON.parse(box_.get() || 'null'); return s && s.v === 1 && rainOf(s.place, s.year) && (s.m > 0 || s.turn > 0) && s.m < 12 ? s : null; } catch (e) { return null; } }
export function verdict(place, year) { var r = rainOf(place, year), q = monsoon(r) / monsoon(normal(place)); return q <= .75 ? 'drought' : q >= 1.2 ? 'flood' : 'usual'; }
function finale() {
  mode = 'end'; panel('none'); $('play').hidden = true; G.over = 1; $('where').textContent = PLACES[G.place] + ', ' + G.year; $('kind').textContent = t(verdict(G.place, G.year)); $('real').textContent = t('real'); fly(far(), 1.8, function () { flutter = now; D = null; }); snd.finish(); after(1.2, function () { snd.finish(); });
  after(1.6, function () { $('end').hidden = false; $('keep').focus(); });
}
export function keep() { // the quilt as a picture
  var q = whole(), k = 1500 / q[0], c = canvas(1500 + 120, q[1] * k + 250), x = c.getContext('2d'), im = makeQuilt(k); x.fillStyle = x.createPattern(quilting(DYE.haldi, 1.6), 'repeat'); x.fillRect(0, 0, c.width, c.height); x.fillStyle = 'rgba(24,8,12,.28)'; x.fillRect(72, 72, 1500 - 12, q[1] * k - 6); x.drawImage(im, 60, 56);
  letters(x, PLACES[G.place] + ', ' + G.year, c.width / 2, q[1] * k + 180, PLACES[G.place].length > 20 ? 62 : 96, V.font, DYE.lal, { align: 'center', print: 'buti' }, 1);
  var a = document.createElement('a'); a.download = 'village-quilt-' + G.year + '.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); document.body.removeChild(a);
}

// ---- the panel ----
var act = null;
function panel(kind, html, go, cls, word) {
  $('panel').hidden = kind === 'none'; $('panel').className = kind; $('ask').hidden = kind !== 'ask' && kind !== 'watch'; $('keys').hidden = kind !== 'ask'; $('pick').hidden = kind !== 'choose'; $('slip').hidden = kind !== 'slip' && kind !== 'go'; act = go || null;
  if (kind === 'choose') { $('pick').firstElementChild.textContent = t('choose'); ORDER.forEach(function (k, i) { var b = $('pick').getElementsByTagName('button')[i]; b.textContent = t(k); b.onclick = function () { choose(k); }; }); }
  if (kind === 'slip' || kind === 'go') { $('note').innerHTML = kind === 'go' ? '<p class="' + (cls === 'good' ? 'big yes' : 'say') + '">' + (cls === 'good' ? html : pretty(html)) + '</p>' : html; $('next').textContent = word || t('go'); $('slip').className = cls || ''; try { $('next').focus({ preventScroll: true }); } catch (e) {} }
  if (kind === 'ask') { $('k-slash').hidden = !D.job.frac; $('k-minus').hidden = !D.job.sign; $('keys').className = D.job.frac || D.job.sign ? 'four' : ''; }
}
export function pressNext() { snd.wake(); snd.press(); var g = act; act = null; if (g) g(); }
export function choose(k) { if (!D || D.scene !== 'choose' || D.pick) return; snd.wake(); D.pick = k; D.at = now; G.crop = k; G.chosen = 1; snd.pluck(5); buzz(12); after(.8, next); }
function buzz(p) { try { if (navigator.vibrate && !V.calm) navigator.vibrate(p); } catch (e) {} }

// ---- fingers ----
var near = -1; function closer(x, y) { // at the end, touch a patch to look at it again
  if (near >= 0) { near = -1; fly(far(), .7, function () { flutter = now; }); snd.swish(); return; } if (to || !flutter) return; var i, p, q = (x - cam.x) / cam.z, r = (y - cam.y) / cam.z;
  for (i = 0; i < 12; i++) { p = spot(i); if (q > p[0] && q < p[0] + U && r > p[1] && r < p[1] + U) { var f = far(), w = whole(), W = w[0] * f.z, s = Math.min(V.h - 80, W, V.w - 24), z = s / U; near = i; flutter = 0; fly({ x: f.x + W / 2 - (p[0] + U / 2) * z, y: Math.max(46, Math.min(f.y + w[1] * f.z / 2, V.h / 2) - s / 2) - p[1] * z, z: z }, .7); snd.swish(); return; } }
}
export function hover(x, y, dx, dy) { if (mode === 'play') { brush(x, y, dx, dy); tail.x = x; tail.y = y; tail.on = 1; } else if (mode === 'hero') brush(x, y, dx * .6, dy * .6); }
export function unhover() { tail.on = 0; }
export function down(x, y) { snd.wake(); if (mode === 'end') { closer(x, y); return; } grab(x, y); if (mode === 'hero') { hero.H.held = 1; hero.H.x = x; hero.H.y = y; hero.H.far = 0; } else if (D && D.scene === 'choose') { var q = (x - rect.x) / rect.s, r = (y - rect.y) / rect.s; if (q > 0 && q < 1 && r > .3 && r < 1) choose(ORDER[clamp(Math.floor(q * 3), 0, 2)]); } }
export function move(x, y) { drag(x, y); var H = hero.H; if (mode === 'hero' && H.held && !H.done) { H.far += Math.abs(x - H.x) + Math.abs(y - H.y); H.x = x; H.y = y; if (H.far > 8) { H.auto = 0; hero.pullTo(x, y); } } }
export function up() { drop(); if (mode === 'hero') { if (hero.H.held && hero.H.far < 9 && !hero.H.done) hero.H.auto = 1; else if (hero.H.held && !hero.H.done && hero.H.to > .5) hero.H.auto = 1; hero.H.held = 0; hero.release(); } }
export function auto() { if (mode === 'hero') hero.H.auto = 1; }
export function where() { return mode; }
export function relang() { quilt = null; fresh = 1; forget(); if (mode === 'hero') hero.layout(t('pull')[0], t('pull')[1]); else { if (D) { D.words = { months: t('months') }; if (D.job) { D.unit = D.job.unit ? t(D.job.unit) : ''; ask(); } if (D.names) D.names = ORDER.map(function (k) { return t(k); }); } } }
export function test(name, z) { // used by tools/ only: jump to a patch, or answer it
  if (name) { typed = ''; G.m = JOBS.indexOf(name); to = null; cam = aim(G.m); var job = makeJob(name, z, rng(z + 5), G); start(name, { n: job.n, job: job, ans: job.answer, unit: job.unit ? t(job.unit) : '' }); ask(); panel('ask'); } else { D.given = String(D.job.answer); D.good = true; D.t = 0; }
}
export function debug() { return { G: G, D: D, mode: mode, rect: rect, busy: !!(flip && flip.go) || !act && !$('slip').hidden }; }
export function init(cv) { mount(cv); hero.H.onDone = function () { $('go').hidden = false; }; }
