// Twelve patches, one a month. Each one acts out the number you give it.
// Every patch is 1000 by 1000 units. A scene has:
//   color        the cloth it is sewn on
//   dur(n)       seconds it takes to act out a number
//   back(x,D,k)  the parts that never move, drawn once
//   draw(D)      the parts that do
// D: n (the job's numbers), job, given (the number tried), ans, t (seconds since it was tried, -1 before),
// a (seconds since it finished acting), keep (1, falling to 0 as it is unpicked), good, help, year, when.
import { DYE, mix, piece, thread, run, rows, smooth, oval, box, moved, ground, clothFill } from './cloth.js';
import { person, FOLK, goat, bird, hut, tree, sun, sack, pot, seed, sprout, roti, coin, line, limb } from './shapes.js';
import { V, put, sprite, tag, putTag, clamp, ease, out, pop, settle, shift } from './stage.js';
import { rng } from './rng.js';
import { value } from './jobs.js';

var P = DYE.rani, TAU = 6.2832;
export var GROUND = {
  sow: '#7A4C30', rain: '#22336B', fence: '#2F6B45', well: '#9CC3DF', share: '#F1E6CF', bazaar: '#A4243D',
  roti: '#176A70', loan: '#4A2B5C', tree: '#A8D0DE', scale: '#E9A51C', level: '#B24E2C', dance: '#331631'
};

// ---- cut-outs, made once and reused ----
function who(i, mood, arms, h) {
  var f = FOLK[i % 6], id = 'who' + i % 6 + '|' + mood + '|' + (arms || '') ;
  return sprite(id, 230, 330, 115, 285, function (x, k) { person(x, f, mood, arms, k); });
}
function folk(i, x, y, m, mood, arms, turn, fx) { put(who(i, mood, arms), x, y, m, turn, fx); }
var UP = [-52, -190, 52, -190], OPEN = [-70, -84, 70, -84], GIVE = [-46, -62, 78, -104], LEFT = [-78, -104, 46, -62], SAD = [-34, -40, 34, -40];
function hole(r) { return sprite('hole' + r, r * 3, r * 3, r * 1.5, r * 1.5, function (x) { x.fillStyle = 'rgba(18,7,6,.62)'; x.beginPath(); oval2(x, 0, 0, r, r * .8); x.fill(); x.strokeStyle = 'rgba(255,235,210,.28)'; x.lineWidth = r * .14; x.beginPath(); x.arc(0, r * .08, r * .98, .5, 2.6); x.stroke(); }); }
function oval2(x, a, b, rx, ry) { x.save(); x.translate(a, b); x.scale(1, ry / rx); x.arc(0, 0, rx, 0, 7); x.restore(); }
function seedS(r, c) { return sprite('seed' + r + c, r * 3.2, r * 3.2, r * 1.6, r * 1.6, function (x, k) { seed(x, r, c, k); }); }
function coinS(r, c) { return sprite('coin' + r + (c || ''), r * 2.8, r * 2.8, r * 1.4, r * 1.4, function (x) { coin(x, r, c); }); }
function slotS(r) { return sprite('slot' + r, r * 2.6, r * 2.6, r * 1.3, r * 1.3, function (x) { x.fillStyle = 'rgba(20,6,12,.28)'; x.beginPath(); x.arc(0, 0, r * .9, 0, 7); x.fill(); thread(x, run(oval(0, 0, r * .9), r * .32, r * .24, null, true), 'rgba(255,240,215,.75)', r * .13); }); }
function sproutS(h, g, c) { return sprite('sprout' + h + g.toFixed(1) + c, h * 1.4, h * 1.7, h * .7, h * 1.5, function (x) { sprout(x, h, g, null, c); }); }
function sackS(w, c) { return sprite('sack' + w + (c || ''), w * 1.4, w * 1.5, w * .7, w * 1.25, function (x, k) { sack(x, w, k, c); }); }
function birdS(f) { return sprite('bird' + f, 130, 90, 65, 55, function (x, k) { bird(x, DYE.tota, k, f); }); }
function goatS(c, l) { return sprite('goat' + c + l, 210, 180, 90, 160, function (x, k) { goat(x, c, k, l); }); }
function hutS(w, c, r) { return sprite('hut' + w + c, w * 1.24, w * 1.1, w * .62, w * 1.02, function (x, k) { hut(x, w, c, r, k); }); }
function rotiS(r) { return sprite('roti' + r, r * 2.5, r * 2.5, r * 1.25, r * 1.25, function (x, k) { roti(x, r, k); }); }
function dropS(L, c) { return sprite('drop' + L + c, 16, L + 16, 8, L + 8, function (x) { thread(x, [0, -L, 0, 0], c, 5); }); }
export var C = { who: who, folk: folk, bird: birdS, goat: goatS, hut: hutS, sack: sackS, coin: coinS, seed: seedS, sprout: sproutS, roti: rotiS, drop: dropS, UP: UP, OPEN: OPEN, SAD: SAD };

function my(D, x, y, px, m) { if (D.t >= 0) putTag(label(D.given, D), x, y, px || 44, P, '#fff', (m == null ? pop(D.t * 1.6) : m) * D.keep); }
export function label(v, D) { return D && D.job.frac ? String(v) : String(v).replace('-', '−'); }
function pinkLine(x1, y1, x2, y2, w) { // a taut thread with a knot at each end
  var a = shift(x1, y1), b = shift(x2, y2), m = shift((x1 + x2) / 2, (y1 + y2) / 2), c = V.ctx, q;
  for (q = 0; q < 3; q++) {
    c.beginPath(); c.lineCap = 'round'; c.moveTo(x1 + a[0], y1 + a[1] + (q ? 0 : 5)); c.quadraticCurveTo((x1 + x2) / 2 + m[0] * 1.6, (y1 + y2) / 2 + m[1] * 1.6 + (q ? 0 : 5), x2 + b[0], y2 + b[1] + (q ? 0 : 5));
    c.strokeStyle = q === 2 ? 'rgba(255,255,255,.45)' : q ? P : 'rgba(24,8,12,.35)'; c.lineWidth = q === 2 ? (w || 9) * .22 : w || 9; c.stroke();
  }
  c.fillStyle = P; c.beginPath(); c.arc(x1 + a[0], y1 + a[1], (w || 9) * 1.1, 0, 7); c.arc(x2 + b[0], y2 + b[1], (w || 9) * 1.1, 0, 7); c.fill();
}
// Everything that is "one slot for each one you need": fill them, leave gaps, or spill.
function fill(D, N, at, full, empty, spill, m, partial) {
  var g = Math.max(0, value(D.given || 0)), step = D.step, i, p, late = D.t >= 0 ? Math.min(.09, 1.1 / Math.max(1, Math.min(g, N * 1.6))) : 0, seen = 0, amt = partial || 1;
  g = g / amt;
  for (i = 0; i < N; i++) {
    p = at(i); var u = D.t < 0 || i >= g ? 0 : pop(D.t - i * late) * D.keep, part = clamp(g - i, 0, 1);
    if (empty && u < .95) put(empty, p[0], p[1], (m || 1) * (D.a > 0 && i >= g ? 1 + .16 * Math.sin(D.a * 7 - i * .3) * Math.exp(-D.a * .7) : 1), 0, 1, i >= g || u < .5 ? 1 : 1 - u);
    if (u > 0) put(full, p[0] + 0, p[1] - (1 - Math.min(1, u)) * 90, (m || 1) * u * Math.sqrt(part), p[2] || 0);
  }
  if (g > N && spill) for (i = N; i < Math.min(g, N + 160); i++) { var q = spill(i - N), v = pop(D.t - (N + (i - N) * .6) * late) * D.keep; if (v > 0) put(full, q[0], q[1] - (1 - Math.min(1, v)) * 90, (m || 1) * v * Math.sqrt(clamp(g - i, 0, 1)), q[2] || 0); }
}
function fillTime(D) { var g = Math.max(1, value(D.given)); return .5 + Math.min(1.1, g * .09) * Math.min(1.5, Math.max(1, g / Math.max(1, value(D.ans)))); }
function heap(x, y, w, r) { return function (i) { var row = 0, n = Math.max(1, Math.floor(w / r / 1.5)), k = i; while (k >= n && n > 1) { k -= n; n--; row++; } var g = rng(i * 7 + 3); return [x + (k - (n - 1) / 2) * r * 1.5 + (g() - .5) * r * .5, y - row * r * 1.15, (g() - .5) * 1.4]; }; }
function hop(D, i) { return D.good && D.a > 0 && !V.calm ? -Math.abs(Math.sin(D.a * 5 + i * 1.3)) * 26 * Math.exp(-D.a * .45) : 0; }
function hill(x, y, c, k, s) { piece(x, smooth([-60, 1060, -60, y + 30, 160, y - 24, 420, y + 14, 700, y - 30, 1060, y + 16, 1060, 1060], true, 6), c, { w: 6, print: s || null, ink: .16, size: 44, seed: 3 }, k); }
function splits(c, from, to, count, vertical, a, b) { // thread every ten, to count by
  if (count < 12) return; var s = [], i;
  for (i = 10; i < count; i += 10) { var q = from + (to - from) * i / count; s = s.concat(vertical ? run([q, a, q, b], 20, 12) : run([a, q, b, q], 20, 12)); }
  thread(c, s, P, 6);
}

export var SCENES = {};

// June. Holes in the soil, one for every seed.
SCENES.sow = {
  dur: fillTime,
  lay: function (n) { var s = Math.min(800 / n.c, 600 / n.r, 150), w = s * n.c, h = s * n.r; return { s: s, x: 530 - w / 2, y: 625 - h / 2, w: w, h: h }; },
  back: function (x, D, k) {
    ground(x, 1000, GROUND.sow, { seed: 4, row: 46, thread: mix(GROUND.sow, '#ffffff', .22) }, k);
    piece(x, smooth([-60, -60, 1060, -60, 1060, 205, 800, 232, 520, 200, 240, 236, -60, 208], true, 6), DYE.haldi, { w: 6, print: 'dots', ink: .2, size: 40 }, k);
    x.save(); x.translate(560, 96); sun(x, 48, k); x.restore();
  },
  draw: function (D) {
    var g = this.lay(D.n), n = D.n, N = n.r * n.c, r = g.s * .36, i, crop = D.year.crop, col = crop === 'peanut' ? '#D99A5B' : crop === 'millet' ? '#E8D49A' : DYE.kora;
    var at = function (i) { return [g.x + (i % n.c + .5) * g.s, g.y + (Math.floor(i / n.c) + .5) * g.s]; };
    folk(1, 128, 296 + hop(D, 0), .82, D.good ? 1 : D.a > 0 ? -.7 : .5, D.good ? UP : GIVE);
    put(sackS(120), 900, 262, 1);
    fill(D, N, at, seedS(Math.max(7, r * .8), col), hole(Math.max(8, r)), heap(890, 326, 200, Math.max(11, r * .8)), D.good && D.a > .1 ? 1 - .8 * ease(D.a * 1.2) : 1);
    if (D.good && D.a > .1) for (i = 0; i < N; i++) { var p = at(i), v = pop((D.a - .1) * 1.1 - (i % n.c + Math.floor(i / n.c)) * .03); if (v > 0) put(sproutS(Math.max(24, Math.min(110, g.s)), .7, ''), p[0], p[1] + r * .2, v, V.calm ? 0 : Math.sin(D.when * 2 + i) * .06); }
    if (D.help) { splits(V.ctx, g.x, g.x + g.w, n.c, 1, g.y - 10, g.y + g.h + 10); splits(V.ctx, g.y, g.y + g.h, n.r, 0, g.x - 10, g.x + g.w + 10); }
    putTag(n.c, g.x + g.w / 2, Math.max(270, g.y - 34), 42); putTag(n.r, Math.max(48, g.x - 42), g.y + g.h / 2, 42);
    if (D.a > 0 && !D.good && value(D.given) < N) { var q = at(Math.floor(value(D.given))), w = ease(D.a * 1.4); put(birdS(Math.sin(D.when * 14) * (1 - w) * .7), 1100 + (q[0] + 30 - 1100) * w, 100 + (q[1] - 20 - 100) * w, .9 * D.keep); }
    my(D, 700, 268, 46);
  }
};

// July. Jars of equal width, so the heights simply add.
SCENES.rain = {
  dur: function () { return 2.1; },
  back: function (x, D, k) {
    ground(x, 1000, GROUND.rain, { seed: 9, print: 'dots', printColor: '#FFFFFF', ink: .07 }, k); hill(x, 905, '#2F6B45', k, 'leaf');
    [[210, 120, 1], [560, 96, 1.2], [860, 130, .9]].forEach(function (c, i) { x.save(); x.translate(c[0], c[1]); x.scale(c[2], c[2]); piece(x, smooth([-130, 30, -120, -14, -70, -20, -40, -66, 24, -62, 50, -28, 110, -26, 130, 24, 60, 40, -60, 42], true), i % 2 ? '#DCE6F6' : '#BFD0EE', { w: 5, print: 'buti', ink: .25, size: 36, printColor: DYE.neel }, k); x.restore(); });
  },
  draw: function (D) {
    var n = D.n, v = [n.a, n.b], c = V.ctx, i, j, sum = 0, mon = D.words.months, col = ['#A9C1EA', '#6F95D8', '#4C74BE'];
    if (n.c) v.push(n.c); v.forEach(function (q) { sum += q; });
    var m = v.length + 1, w = m > 3 ? 150 : 180, gap = (1000 - w * m) / (m + 1), H = 640, s = H / (Math.max(sum, Math.min(value(D.given || 0), sum * 1.35)) * 1.1), base = 880, p = D.t < 0 ? 0 : clamp((D.t - .35) / 1.5, 0, 1), acc = 0;
    if (!V.calm) for (i = 0; i < 46; i++) { var y = (i * 137 + D.when * 620) % 900, x = (i * 211) % 1000; put(dropS(26, '#A9C1EA'), x, 150 + y, 1, 0, 1, y > 650 ? (900 - y) / 250 : .8); }
    var q = this, X = function (i) { return gap + i * (w + gap); };
    for (i = 0; i < m; i++) put(sprite('jar' + w, w + 60, H + 90, 30, H + 40, function (x, k) { piece(x, box(0, -H, w, H, 26), '#F4EDDC', { w: 6, edge: DYE.haldi, ink: .1, print: 'stripe', size: 60, printColor: DYE.aasman }, k); piece(x, box(-14, -H - 20, w + 28, 34, 12), '#B4532F', { w: 5 }, k); }), X(i), base, 1);
    for (i = 0; i < v.length; i++) {
      var from = i / v.length, u = ease((p - from) * v.length) * D.keep, left = v[i] * (1 - u);
      water(c, X(i), base, w, left * s, col[i], D.when, 0, i); water(c, X(m - 1), base - acc * s, w, v[i] * u * s, col[i], D.when, acc > 0, i); acc += v[i] * u;
      if (u > .01 && u < .99) for (j = 0; j < 9; j++) { var f = ((D.when * 1.6 + j / 9) % 1), ax = X(i) + w / 2, bx = X(m - 1) + w / 2; put(dropS(20, col[i]), ax + (bx - ax) * f, base - v[i] * s - Math.sin(f * 3.14) * 170 + ((base - acc * s) - (base - v[i] * s)) * f, 1.2, 1.4); }
      putTag(v[i], X(i) + w / 2, base - 34, 44); putTag(mon[[n.m1, n.m2, n.m3][i] - 5 < 0 ? 0 : [n.m1, n.m2, n.m3][i] - 5], X(i) + w / 2, base - H - 64, 34);
    }
    if (D.t >= 0) { var ty = Math.max(150, base - value(D.given) * s), k = D.keep * out(D.t * 3), l = X(m - 1) - 26, rr = X(m - 1) + w + 26; if (k > .02) { pinkLine(l + (1 - k) * w * .5, ty, rr - (1 - k) * w * .5, ty); my(D, l - 40, ty, 44); } }
    else putTag('?', X(m - 1) + w / 2, base - H * .5, 90, P, '#fff', 1 + (V.calm ? 0 : Math.sin(D.when * 3) * .04));
  }
};
function water(c, x, y, w, h, col, t, open, seedn) {
  if (h < 1) return; var a = shift(x + w / 2, y - h), i, s = [];
  c.save(); c.beginPath(); c.moveTo(x + 9, y - (open ? 0 : 9)); c.lineTo(x + 9 + a[0] * .2, y - h);
  for (i = 0; i <= 8; i++) c.lineTo(x + 9 + (w - 18) * i / 8 + a[0] * .3, y - h + (V.calm ? 0 : Math.sin(t * 3 + i * .9 + seedn) * Math.min(4, h * .1)) + a[1] * Math.sin(i / 8 * 3.14));
  c.lineTo(x + w - 9, y - (open ? 0 : 9)); c.closePath(); c.fillStyle = col; c.fill(); c.clip();
  for (i = 14; i < h; i += 30) s = s.concat(run([x + 16, y - h + i, x + w * .5, y - h + i + 7, x + w - 16, y - h + i], 20, 14));
  if (s.length) thread(c, s, 'rgba(255,255,255,.55)', 4); c.restore();
}

// August. A rope round a field.
SCENES.fence = {
  dur: function () { return 2; },
  lay: function (n) { var s = Math.min(700 / n.l, 560 / n.w); if (n.w * s < 170) s = 170 / n.w; var w = Math.min(760, n.l * s), h = Math.min(600, n.w * s); return { x: 500 - w / 2, y: 540 - h / 2, w: w, h: h }; },
  back: function (x, D, k) {
    ground(x, 1000, GROUND.fence, { seed: 2, print: 'leaf', printColor: '#7FB069', ink: .3, size: 60 }, k);
    var g = this.lay(D.n); piece(x, box(g.x, g.y, g.w, g.h, 4), '#D9B24A', { w: 6, print: 'zig', ink: .35, size: 34, printColor: '#8C6A1C', edge: 0 }, k);
    [[90, 160, 190], [915, 980, 210]].forEach(function (t, i) { x.save(); x.translate(t[0], t[1]); tree(x, t[2], '#3F8A52', k, null, i + 3); x.restore(); });
  },
  draw: function (D) {
    var g = this.lay(D.n), n = D.n, per = 2 * (n.l + n.w), v = Math.max(0, value(D.given || 0)), c = V.ctx, p = D.t < 0 ? 0 : ease(D.t / 1.9) * D.keep, i, L = v * p, pts = [], gap = D.a > 0 && v < per && !D.good;
    var at = function (d) { d = d % per; if (d < n.l) return [g.x + g.w * d / n.l, g.y]; d -= n.l; if (d < n.w) return [g.x + g.w, g.y + g.h * d / n.w]; d -= n.w; if (d < n.l) return [g.x + g.w - g.w * d / n.l, g.y + g.h]; d -= n.l; return [g.x, g.y + g.h - g.h * d / n.w]; };
    var every = per <= 60 ? 1 : per <= 200 ? 5 : 20, post = sprite('post', 30, 60, 15, 44, function (x, k) { piece(x, box(-7, -38, 14, 46, 5), '#8A5A38', { w: 3.4, edge: 0 }, k); });
    // goats
    var e = at(Math.min(per - .01, v + (per - v) * .5)), w = gap ? ease(D.a * .8) : 0, cx = g.x + g.w * .42, cy = g.y + g.h * .62, ox = clamp(e[0] + (e[0] - 500) * .22, 100, 900), oy = clamp(e[1] + (e[1] - 540) * .3 + 60, 120, 950);
    put(goatS('#F4EDDC', D.help ? .2 : 0), cx + (ox - cx) * w, cy + (oy - cy) * w + hop(D, 0) - (w > 0 && w < 1 ? Math.abs(Math.sin(D.a * 14)) * 14 : 0), Math.min(1.1, g.h / 250), 0, ox < cx && w ? -1 : 1);
    if (g.w > 330) put(goatS('#8A6A56', .5), g.x + g.w * .76, g.y + g.h * .8 + hop(D, 2), Math.min(1, g.h / 280), 0, -1);
    if (D.t < 0 && D.keep === 1) thread(c, run([g.x, g.y, g.x + g.w, g.y, g.x + g.w, g.y + g.h, g.x, g.y + g.h], 16, 14, null, true), 'rgba(255,250,235,.85)', 5);
    for (i = 0; i < per; i += every) { var q = at(i); put(post, q[0], q[1], .9); }
    if (L > 0) {
      var end = Math.min(L, per); for (i = 0; i <= 60; i++) { q = at(end * i / 60 - (i === 60 && end === per ? .001 : 0)); var s = shift(q[0], q[1]); pts.push(q[0] + s[0], q[1] - 16 + s[1] + (V.calm ? 0 : Math.sin(i * 1.1 + D.when * 2) * 1.4)); }
      [n.l, n.l + n.w, 2 * n.l + n.w].forEach(function (d) { if (d < end) { var z = Math.round(d / end * 60), q = at(d), s = shift(q[0], q[1]); pts[z * 2] = q[0] + s[0]; pts[z * 2 + 1] = q[1] - 16 + s[1]; } });
      line(c, pts, P, 11);
      if (L > per) { var ex = Math.min(6, 1.2 + (L - per) / per * 6), co = [], z; for (z = 0; z < ex * 20; z++) co.push(g.x - 50 + Math.cos(z / 20 * TAU) * (20 + z * .34), g.y + 40 + Math.sin(z / 20 * TAU) * (13 + z * .22)); line(c, co, P, 10); }
      var tip = at(Math.min(L, per - .01)); if (!D.good) my(D, clamp(tip[0], 90, 910), clamp(tip[1] - 62, 60, 950), 46); else my(D, 500, Math.max(54, g.y - 140), 50);
    }
    putTag(n.l, g.x + g.w / 2, g.y - 62, 46); putTag(n.w, g.x + g.w + 62, g.y + g.h / 2, 46);
    if (D.help) { putTag(n.l, g.x + g.w / 2, g.y + g.h + 40, 46); putTag(n.w, g.x - 56, g.y + g.h / 2, 46); }
  }
};

// September. A bucket, a rope and the water below.
SCENES.well = {
  dur: function () { return 1.9; },
  back: function (x, D, k) {
    ground(x, 1000, GROUND.well, { seed: 6 }, k);
    [[180, 110, 1], [840, 70, .8]].forEach(function (c) { x.save(); x.translate(c[0], c[1]); x.scale(c[2], c[2]); piece(x, smooth([-90, 20, -70, -16, -20, -40, 40, -30, 90, 16, 0, 30], true), '#FFFFFF', { w: 5, edge: DYE.aasman }, k); x.restore(); });
    piece(x, smooth([-60, 1060, -60, 236, 300, 226, 700, 230, 1060, 236, 1060, 1060], true, 6), '#8C5A38', { w: 6, print: 'bandh', ink: .2, size: 70, printColor: '#F4EDDC' }, k);
    piece(x, smooth([-60, 1060, -60, 560, 240, 590, 640, 556, 1060, 580, 1060, 1060], true, 6), '#6A4028', { w: 6, print: 'dots', ink: .2, size: 60, printColor: '#F4EDDC' }, k);
    piece(x, box(372, 210, 256, 830, 8), '#3A2018', { w: 7, edge: '#C98F5E', len: 22, gap: 10 }, k);
    piece(x, box(340, 190, 320, 44, 10), '#C9826A', { w: 6, print: 'check', size: 40, ink: .3, printColor: '#8C3F2A' }, k);
    piece(x, box(352, 40, 22, 160, 6), DYE.mitti, { w: 5, edge: 0 }, k); piece(x, box(626, 40, 22, 160, 6), DYE.mitti, { w: 5, edge: 0 }, k); piece(x, box(336, 30, 328, 24, 8), DYE.mitti, { w: 5, edge: 0 }, k);
  },
  draw: function (D) {
    var n = D.n, neg = D.job.sign, v = value(D.given || 0), c = V.ctx, top = 236, p = D.t < 0 ? 0 : settle(D.t / 1.7, D.t - 1.7) * D.keep, deep = neg ? Math.max(n.a, D.t >= 0 ? Math.min(-v, n.a * 1.5) : 0) * 1.12 : n.a * 1.16, s = 700 / deep, i, step = deep > 500 ? 100 : deep > 60 ? 10 : deep > 24 ? 5 : 1, r = [];
    for (i = 0; i * s < 740; i += step) { r.push(380, top + i * s, i % (step * 5) ? 396 : 410, top + i * s); if (i && (i % (step * 5) === 0 || step >= 10 && deep / step < 9 || step === 5)) putTag(neg ? '−' + i : i, 318, top + i * s, 28); }
    thread(c, r, '#F4EDDC', 5);
    var wy = top + (neg ? n.a - n.b * p : n.a) * s;
    c.save(); c.beginPath(); c.rect(386, 200, 228, 760); c.clip(); water(c, 377, 975, 246, 975 - wy, '#4C86C6', D.when, 1, 3); c.restore();
    if (neg) {
      putTag('−' + n.a, 700, top + n.a * s, 44); if (p > .02 || D.t < 0) { var ay = top + n.a * s, by = top + (n.a - n.b * (D.t < 0 ? 1 : p)) * s; if (D.t < 0) { thread(c, run([500, ay - 20, 500, ay - 90], 14, 10), '#fff', 7); thread(c, [500, ay - 96, 482, ay - 74, 500, ay - 96, 518, ay - 74], '#fff', 7); } }
      putTag('0', 318, top, 34); if (D.t < 0) putTag('↑ ' + n.b, 500, top + n.a * s - 134, 44, DYE.neel, '#fff');
      if (D.t >= 0) { var ty = clamp(top - v * s, 60, 950), k = D.keep * out(D.t * 3); if (k > .02) { pinkLine(500 - 128 * k, ty, 500 + 128 * k, ty); my(D, 706, ty === top + n.a * s ? ty - 70 : ty, 46); } }
      put(who(0, D.good ? 1 : D.a > 0 ? -.6 : .4, D.good ? UP : null), 830, 262 + hop(D, 1), .86); return;
    }
    var bottom = n.a * 1.1, d = n.b + v * p, by2 = top + Math.min(d, bottom) * s, sw = V.calm ? 0 : Math.sin(D.when * 2.2) * 5 * (d < n.a ? 1 : .2), q = shift(500, by2);
    var rope = [500, 58]; for (i = 1; i < 8; i++) rope.push(500 + sw * i / 8 + q[0] * i / 8, 58 + (by2 - 118) * i / 8);
    rope.push(500 + sw + q[0], by2 - 60 + q[1]); 
    var mark = top + n.b * s; line(c, rope, '#E8D3A2', 8);
    if (D.t >= 0 && v > 0) { var pk = [500 + sw * .5, Math.min(mark, by2 - 60)]; pk.push(500 + sw + q[0], by2 - 60 + q[1]); if (by2 - 60 > pk[1]) line(c, pk, P, 10); }
    if (d > bottom) { var sl = [], e = Math.min(60, (d - bottom) * s * .5); for (i = 0; i < 26; i++) sl.push(500 + Math.sin(i * .9) * (18 + e), by2 - 70 - i * 1.6 * (1 + e / 60)); line(c, sl, P, 9); }
    put(sprite('bucket', 110, 120, 55, 84, function (x, k) { line(x, [-30, -46, -18, -74, 0, -80, 18, -74, 30, -46], '#5B6675', 5); piece(x, smooth([-34, -46, -26, 0, 0, 6, 26, 0, 34, -46], true, 5), '#8C99AC', { w: 5, edge: '#EAF0F8' }, k); }), 500 + sw, by2 + 4, 1.1, sw * .008);
    if (d >= n.a && by2 > wy) { c.save(); c.globalAlpha = .5; c.beginPath(); c.rect(386, wy, 228, 760 - wy + 200); c.clip(); water(c, 377, 975, 246, 975 - wy, '#4C86C6', D.when, 1, 3); c.restore(); }
    put(sprite('wheel', 90, 90, 45, 45, function (x, k) { piece(x, oval(0, 0, 34), '#D9A227', { w: 5, edge: DYE.kajal }, k); piece(x, oval(0, 0, 9), DYE.kajal, { w: 3, edge: 0 }, k); }), 500, 58, 1, d * .5);
    putTag(n.a, 706, wy, 46, '#2B5D9B', '#fff'); thread(c, run([628, wy, 662, wy], 10, 8), '#fff', 5);
    if (D.t < 0 || D.help) { putTag(n.b, 706, mark - 20, 46); }
    if (D.t >= 0) my(D, 300, clamp((mark + by2 - 60) / 2, 300, 900), 46);
    if (D.help) pinkLine(666, mark, 666, wy - 20, 6);
    var hand = sprite('puller' + (D.good ? 1 : D.a > 0 ? -1 : 0), 260, 330, 130, 285, function (x, k) { person(x, FOLK[0], D.good ? 1 : D.a > 0 ? -.7 : .4, D.good ? UP : LEFT, k); });
    put(hand, 760, 250 + hop(D, 0), .9);
  }
};

// October. Deal the grain out, home by home.
SCENES.share = {
  dur: function (D) { return 1 + Math.min(1.6, D.n.b * .2); },
  lay: function (h) { var c = h <= 5 ? h : h <= 10 ? 5 : 6, r = Math.ceil(h / c); return { c: c, r: r, w: Math.min(890 / c, 270), h: r === 1 ? 420 : r === 2 ? 285 : 190, y: r === 1 ? 880 : r === 2 ? 640 : 560 }; },
  back: function (x, D, k) {
    ground(x, 1000, GROUND.share, { seed: 8, print: 'buti', printColor: '#A4243D', ink: .16, size: 70, thread: '#CDBB95' }, k);
    piece(x, smooth([-60, 1060, -60, 420, 260, 404, 620, 424, 1060, 400, 1060, 1060], true, 6), '#D9B46A', { w: 6, print: 'dots', ink: .2, size: 50 }, k);
    piece(x, box(330, 60, 340, 300, 60), '#B4532F', { w: 7, print: 'zig', size: 54, ink: .25 }, k); piece(x, box(372, 104, 256, 226, 20), '#3A1D14', { w: 5, edge: '#F4EDDC' }, k);
  },
  draw: function (D) {
    var n = D.n, g = this.lay(n.b), v = value(D.given || 0), q = n.a / n.b, c = V.ctx, i, dealt = 0, cap = Math.max(q, Math.min(v, q * 1.5)) * 1.02, dur = this.dur(D), cols = ['#A4243D', '#22336B', '#2F6B45', '#7B3F8C', '#176A70', '#C0602B'];
    for (i = 0; i < n.b; i++) {
      var u = D.t < 0 ? 0 : ease((D.t - .3 - i * (dur - 1) / n.b) / .6) * D.keep, got = Math.max(0, Math.min(v, n.a - v * i)), x = 500 + (i % g.c - (Math.min(g.c, n.b - Math.floor(i / g.c) * g.c) - 1) / 2) * g.w, y = g.y + Math.floor(i / g.c) * g.h, w = g.w * .72, H = (g.h - 40) * .82, lack = D.a > 0 && got < v - 1e-9;
      dealt += got * u;
      put(hutS(Math.round(w), cols[i % 6], i % 2 ? '#C9A24A' : '#B98B3C'), x - g.w * .1, y + hop(D, i) * .4, 1);
      var bx = x + g.w * .27, bw = Math.max(20, g.w * .17), bh = H * got / cap * u;
      put(sprite('bin' + Math.round(bw) + '_' + Math.round(H), bw + 30, H + 30, bw / 2 + 15, H + 15, function (z, k) { piece(z, box(-bw / 2, -H, bw, H, 8), '#F4EDDC', { w: 4, edge: '#B98B3C', len: 9, gap: 6 }, k); }), bx, y, 1);
      if (bh > 2) { var s = shift(bx, y - bh); c.save(); c.beginPath(); c.moveTo(bx - bw * .36, y - 5); c.lineTo(bx - bw * .36 + s[0], y - bh + s[1]); c.quadraticCurveTo(bx + s[0], y - bh - 8 + s[1], bx + bw * .36 + s[0], y - bh + s[1]); c.lineTo(bx + bw * .36, y - 5); c.closePath(); clothFill(c, '#DDA83A', { print: 'dots', size: 13, ink: .5, printColor: '#8C5A1C' }, V.K); c.restore(); }
      if (D.t >= 0 && D.keep > .1) { var ly = y - H * Math.min(v, cap) / cap; pinkLine(bx - bw * .7, ly, bx + bw * .7, ly, 6); }
      if (lack) put(tagX('!'), x - g.w * .1, y - w * .62, pop(D.a * 2 - i * .05) * D.keep * Math.min(1, w / 90));
    }
    var left = clamp((n.a - dealt) / n.a, 0, 1), top = 318 - 200 * left;
    if (left > .003) { c.save(); c.beginPath(); c.moveTo(384, 320); c.lineTo(384, top + 10); for (i = 0; i <= 10; i++) c.lineTo(384 + 23.2 * i, top + 10 - Math.sin(i / 10 * 3.14) * 16 * Math.min(1, left * 3)); c.lineTo(616, 320); c.closePath(); clothFill(c, '#DDA83A', { print: 'dots', size: 18, ink: .5, printColor: '#8C5A1C' }, V.K); c.restore(); }
    putTag(n.a + ' ' + D.unit, 500, 74, 50); folk(4, 220, 398 + hop(D, 1), .98, D.good ? 1 : D.a > 0 ? -.6 : .5, D.good ? UP : GIVE); folk(3, 790, 398 + hop(D, 2), .98, D.good ? 1 : D.a > 0 ? -.6 : .5, D.good ? UP : LEFT);
    if (D.t >= 0) my(D, 790, 156, 50);
    if (D.a > 0 && !D.good && v < q) putTag('+' + round(n.a - v * n.b), 500, 212, 56, P, '#fff', pop(D.a * 2) * D.keep);
  }
};
function round(v) { return Math.round(v * 100) / 100; }
function tagX(t) { var s = tag(t, 50, P, '#fff'); s.ox = s.w / 2; s.oy = s.h / 2; return s; }

// November. Pay the shopkeeper.
SCENES.bazaar = {
  dur: fillTime,
  back: function (x, D, k) {
    ground(x, 1000, GROUND.bazaar, { seed: 3, print: 'bandh', printColor: '#F2B71F', ink: .22, size: 80 }, k);
    piece(x, box(90, 470, 820, 60, 8), '#6E4630', { w: 6, edge: '#DDB67A' }, k);
    piece(x, box(110, 520, 780, 430, 8), '#8A5A38', { w: 6, print: 'stripe', size: 90, ink: .16, edge: '#DDB67A' }, k);
    piece(x, box(100, 60, 20, 420, 4), '#6E4630', { w: 4, edge: 0 }, k); piece(x, box(880, 60, 20, 420, 4), '#6E4630', { w: 4, edge: 0 }, k);
    for (var i = 0; i < 9; i++) piece(x, smooth([60 + i * 98, 40, 158 + i * 98, 40, 158 + i * 98, 128, 109 + i * 98, 168, 60 + i * 98, 128], true, 4), i % 2 ? '#F4EDDC' : '#22336B', { w: 5 }, k);
  },
  draw: function (D) {
    var n = D.n, N = value(D.ans), unit = N <= 60 ? 1 : N <= 250 ? 5 : 10, S = Math.ceil(N / unit), per = S <= 12 ? 6 : S <= 30 ? 10 : 12, r = S <= 12 ? 44 : S <= 30 ? 32 : 27, rowsN = Math.ceil(S / per), y0 = 742 - (rowsN - 1) * r * 1.15, v = value(D.given || 0), i, one = n.p / n.k;
    folk(3, 500, 486 + hop(D, 0), 1.2, D.good ? 1 : D.a > 0 && v < N ? -.8 : .6, D.good ? UP : OPEN);
    var A = 96 + 14 * Math.min(6, n.k), B = Math.min(230, A * Math.pow(n.m / n.k, .4)), split = D.help && n.k > 1 && n.k < 13;
    if (split) for (i = 0; i < n.k; i++) put(sackS(62), 150 + (i % 4) * 58, 484 - Math.floor(i / 4) * 62, pop((D.when - D.helpAt) * 2 - i * .08)); else put(sackS(Math.round(A)), 230, 484, 1);
    put(sackS(Math.round(B), '#DDB67A'), 770, 484, 1);
    putTag(split ? '1 → ₹' + one : n.k + ' → ₹' + n.p, 230, 520, 46, split ? P : null, split ? '#fff' : null); putTag(n.m + ' → ₹?', 770, 520, 46);
    fill(D, S, function (i) { return [500 + (i % per - (Math.min(per, S - Math.floor(i / per) * per) - 1) / 2) * r * 2.3, y0 + Math.floor(i / per) * r * 2.3]; }, coinS(r, unit === 1 ? null : unit === 5 ? '#C9CDD4' : '#C77A3A'), slotS(r), function (i) {
      var g = rng(i + 5), u = Math.max(0, D.a + .2), far = Math.min(1, u * 1.2); return [560 + g() * 340 * far + i % 5 * 12, 900 + (i % 3) * 22, far * 9 * (g() + .5)]; }, 1, unit);
    if (unit > 1) { put(coinS(20, unit === 5 ? '#C9CDD4' : '#C77A3A'), 170, 912, 1); putTag('₹' + unit, 232, 912, 30); }
    if (D.t >= 0) my(D, 500, 582, 54);
  }
};

// December. Rotis, whole and in parts.
SCENES.roti = {
  dur: function (D) { return D.job.frac ? 1.7 : fillTime(D); },
  back: function (x, D, k) {
    ground(x, 1000, GROUND.roti, { seed: 5, print: 'buti', printColor: '#F2B71F', ink: .22, size: 74 }, k);
    if (D.job.frac) { piece(x, oval(500, 660, 300), '#C9CDD4', { w: 8, edge: '#7E828F' }, k); piece(x, oval(500, 660, 262), '#AEB4BF', { w: 5, edge: 0 }, k); }
    else { piece(x, box(70, 560, 860, 370, 60), '#F4EDDC', { w: 7, print: 'check', size: 50, ink: .14, printColor: '#A4243D' }, k); }
  },
  draw: function (D) {
    var n = D.n, c = V.ctx, i, j;
    if (D.job.frac) {
      var A = n.a / n.b, B = n.c / n.d, v = value(D.given || 0), p = D.t < 0 ? 0 : ease(D.t / .9) * D.keep, p2 = D.t < 0 ? 0 : ease((D.t - .5) / .9) * D.keep, R = 240, g = A + B;
      var pie = function (f, col, den) { return sprite('pie' + f.toFixed(3) + col, 560, 560, 280, 280, function (x, k) { x.save(); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 262, -1.5708, -1.5708 + f * TAU); x.closePath(); x.clip(); roti(x, R, k); x.globalAlpha = .3; x.fillStyle = col; x.fillRect(-300, -300, 600, 600); x.restore(); var o = [0, 0], q; for (q = 0; q <= 24; q++) o.push(Math.cos(-1.5708 + f * TAU * q / 24) * R, Math.sin(-1.5708 + f * TAU * q / 24) * R); thread(x, run(o, 15, 10, null, true), col, 6);
        for (q = 1; q < Math.round(f * den); q++) thread(x, run([0, 0, Math.cos(-1.5708 + q / den * TAU) * R, Math.sin(-1.5708 + q / den * TAU) * R], 12, 10), col, 4); }); };
      var both = n.b * n.d / gcd(n.b, n.d);
      put(pie(A, '#A4243D', D.help ? both : n.b), 250 + 250 * p, 205 + 455 * p, .62 + .38 * p, 0); put(pie(B, '#22336B', D.help ? both : n.d), 750 - 250 * p2, 205 + 455 * p2, .62 + .38 * p2, A * TAU * p2);
      putTag(n.a + '/' + n.b, 118, 330, 54, '#A4243D', '#fff'); putTag(n.c + '/' + n.d, 882, 330, 54, '#22336B', '#fff'); putTag('+', 500, 200, 60);
      if (D.t >= 0) { var an = -1.5708 + Math.min(v, .9999) * TAU * out(D.t / 1.5), k = D.keep; pinkLine(500, 660, 500 + Math.cos(an) * 300 * k, 660 + Math.sin(an) * 300 * k, 10); var s = []; for (i = 0; i <= 40; i++) s.push(500 + Math.cos(-1.5708 + (an + 1.5708) * i / 40) * 284, 660 + Math.sin(-1.5708 + (an + 1.5708) * i / 40) * 284); if (k > .9) thread(c, run(s, 18, 9), P, 9); my(D, 500 + Math.cos(an) * 352 * k, clamp(660 + Math.sin(an) * 330 * k, 300, 950), 50); }
      if (D.good) { folk(0, 90, 920 + hop(D, 0), .8, 1, UP); folk(3, 910, 920 + hop(D, 1), .8, 1, UP); }
      return;
    }
    var N = value(D.ans), r = n.n > 24 ? 40 : 46, per = n.n <= 10 ? 5 : n.n <= 21 ? 7 : 9, taken = D.t < 0 ? 0 : Math.min(n.n, value(D.given)), late = .05;
    for (i = 0; i < n.n; i++) { var u = D.t < 0 || i >= taken ? 0 : ease((D.t - i * late) / .4) * D.keep, x = 500 + (i % per - (Math.min(per, n.n - Math.floor(i / per) * per) - 1) / 2) * r * 2.2, y = 190 + Math.floor(i / per) * r * 2.05, pp = per <= 7 ? 7 : 8, X = 500 + (i % pp - (pp - 1) / 2) * r * 2.3, Y = 660 + Math.floor(i / pp) * r * 2.1;
      if (i < N) put(slotS(r * .92), X, Y, 1, 0, 1, i < taken && u > .9 ? 0 : .9);
      D.move = D.move || []; D.move[i] = [x + (X - x) * u, y + (Y - y) * u - Math.sin(u * 3.14) * 60, u]; }
    for (i = 0; i < n.n; i++) { var m = D.move[i]; put(rotiS(r), m[0], m[1], 1 + Math.sin(m[2] * 3.14) * .2, m[2] * 3 + i); }
    if (D.help) { var one = n.n / n.d; for (j = 0; j < n.d; j++) for (i = 0; i < one; i++) { var z = j * one + i; if (z % per === 0 || i === 0) { } var q = 500 + (z % per - (Math.min(per, n.n - Math.floor(z / per) * per) - 1) / 2) * r * 2.2, w = 190 + Math.floor(z / per) * r * 2.05; thread(c, run(oval(q, w, r * 1.02), 9, 6, null, true), ['#F2B71F', '#DB1F78', '#FFFFFF', '#7FB069', '#A9C1EA'][j % 5], 7); } }
    putTag(n.n, 90, 150, 50); putTag(n.t + '/' + n.d, 910, 150, 54, '#A4243D', '#fff'); folk(2, 90, 940 + hop(D, 0), .74, D.good ? 1 : D.a > 0 ? -.6 : .6, D.good ? UP : null); folk(5, 912, 940 + hop(D, 1), .74, D.good ? 1 : D.a > 0 ? -.6 : .6, D.good ? UP : null);
    if (D.t >= 0) my(D, 500, 575, 50);
  }
};
function gcd(a, b) { return b ? gcd(b, a % b) : a; }

// January. A little extra on every pile.
SCENES.loan = {
  dur: fillTime,
  back: function (x, D, k) {
    ground(x, 1000, GROUND.loan, { seed: 7, print: 'dots', printColor: '#F2B71F', ink: .2, size: 60 }, k);
    piece(x, box(60, 846, 880, 60, 10), '#6E4630', { w: 6, edge: '#DDB67A' }, k);
  },
  draw: function (D) {
    var n = D.n, q = n.p / n.each, full = Math.ceil(q), w = Math.min(150, 850 / full), one = w < 90 || n.k < 2, r = Math.min(one ? 26 : 28, w * .4), N = value(D.ans), H = full > 12 ? 190 : 250, i, c = V.ctx, bw = w * .7;
    var note = function (part) { return sprite('stack' + Math.round(bw) + '_' + part + n.each, bw + 30, H + 40, bw / 2 + 15, H + 20, function (x, k) { var hh = H * part; piece(x, box(-bw / 2, -hh, bw, hh, 6), n.each === 100 ? '#7FA58A' : '#C98F4E', { w: 5, print: 'stripe', size: 26, ink: .3, printColor: '#F4EDDC', turn: 1.5708 }, k); if (bw > 50) { x.fillStyle = '#22200F'; x.font = '700 ' + Math.min(40, bw * .4) + 'px ' + V.font; x.textAlign = 'center'; x.fillText('₹' + Math.round(n.each * part), 0, -hh / 2 + 12); } }); };
    var slots = []; for (i = 0; i < full; i++) { var part = Math.min(1, q - i), x = 500 + (i - (full - 1) / 2) * w; put(note(part), x, 852, 1); for (var j = 0; j < Math.round(n.k * part); j++) slots.push([x + (one ? 0 : (j % 2 ? 1 : -1) * r * 1.12), 836 - H * part - r * 1.1 - (one ? j : Math.floor(j / 2)) * r * (one ? 1.5 : 2.2)]); }
    while (slots.length < N) slots.push([500, 500]);
    fill(D, N, function (i) { return slots[i]; }, coinS(r, '#D9A227'), slotS(r), function (i) { var g = rng(i + 2), u = Math.min(1, Math.max(0, D.a + .3)); return [860 - g() * 260, 330 - (1 - u) * 200 + g() * 60, u * 7 * g()]; }, 1);
    putTag('₹' + n.p, 500, 940, 48); putTag('₹' + n.k + ' / ₹' + n.each, 250, 120, 50, '#D9A227', '#22200F');
    var up = D.a > 0 && !D.good && value(D.given) > N; folk(5, 830, 300 + hop(D, 0), 1.1, up || D.t < 0 ? .9 : D.good ? .2 : -.5, up ? UP : OPEN); folk(4, 640, 300 + hop(D, 1), 1, D.good ? 1 : D.a > 0 ? -.7 : -.1, D.good ? UP : SAD);
    if (D.t >= 0) my(D, 420, 240, 54); if (D.help && full < 13) { var s = shift(500, 500); thread(c, run(box(500 - full * w / 2, 830 - H - (one ? n.k * r * 1.5 : Math.ceil(n.k / 2) * r * 2.2) - 10, w, (one ? n.k * r * 1.5 : Math.ceil(n.k / 2) * r * 2.2) + 14, 10), 12, 8, null, true), P, 6); }
  }
};

// February. The same sun makes every shadow.
SCENES.tree = {
  dur: function () { return 1.9; },
  back: function (x, D, k) {
    ground(x, 1000, GROUND.tree, { seed: 5 }, k); x.save(); x.translate(110, 120); sun(x, 62, k); x.restore();
    hill(x, 800, '#7FB069', k, 'leaf'); piece(x, smooth([-60, 1060, -60, 862, 500, 852, 1060, 862, 1060, 1060], true, 6), '#D9B46A', { w: 6, print: 'dots', ink: .2 }, k);
  },
  lay: function (D) { var n = D.n, H = value(D.ans); return { s: Math.min(560 / n.c, 520 / H), tx: 350, y: 868, H: H }; },
  draw: function (D) {
    var n = D.n, g = this.lay(D), s = g.s, c = V.ctx, y = g.y, v = Math.max(0, value(D.given || 0)), sx = 120 + 0, H = g.H, i;
    var stickH = n.a * s, shade = function (x0, len, h) { c.save(); c.globalAlpha = .34; c.fillStyle = '#1D2A3A'; c.beginPath(); c.moveTo(x0, y - 8); c.lineTo(x0 + len, y + 2); c.lineTo(x0, y + 14); c.closePath(); c.fill(); c.restore(); };
    shade(sx, n.b * s, 1); c.save(); c.globalAlpha = .34; c.fillStyle = '#1D2A3A'; c.beginPath(); c.moveTo(g.tx, y - 9); c.lineTo(g.tx + n.c * s * .5, y - 26); c.quadraticCurveTo(g.tx + n.c * s, y - 22, g.tx + n.c * s, y); c.quadraticCurveTo(g.tx + n.c * s, y + 24, g.tx + n.c * s * .5, y + 24); c.lineTo(g.tx, y + 12); c.fill(); c.restore();
    put(sprite('stick' + Math.round(stickH), 40, stickH + 30, 20, stickH + 12, function (x, k) { piece(x, box(-7, -stickH, 14, stickH, 4), '#8A5A38', { w: 3.4, edge: 0 }, k); }), sx, y + 4, 1);
    var th = H * s * 1.0; put(sprite('tree' + Math.round(th), th * 1.1, th * 1.15, th * .55, th * 1.08, function (x, k) { tree(x, th / .99, '#2F6B45', k, D.good ? '#A4243D' : null, 4); }), g.tx, y + 4, 1, V.calm ? 0 : Math.sin(D.when * 1.2) * .012);
    var u = D.t < 0 ? 0 : settle(D.t / 1.5, D.t - 1.5) * D.keep, lh = Math.min(v * s, 800) * u, lx = g.tx + 70;
    if (lh > 4) { var rail = [], stp = [], o = shift(lx, y - lh); line(c, [lx - 20, y, lx - 20 + o[0], y - lh + o[1]], P, 9); line(c, [lx + 20, y, lx + 20 + o[0], y - lh + o[1]], P, 9); for (i = 18; i < lh; i += 30) { var f = i / lh; stp.push(lx - 18 + o[0] * f, y - i + o[1] * f, lx + 18 + o[0] * f, y - i + o[1] * f); } thread(c, stp, P, 7); }
    folk(D.good ? 1 : 3, lx, y - lh + 6 + (D.good ? hop(D, 0) * .5 : 0), .62, D.good ? 1 : D.a > 0 ? -.6 : .5, D.a > 0 ? UP : lh > 4 ? UP : null, D.a > 0 && v > H ? Math.sin(D.when * 6) * .09 : 0);
    var fly = D.good ? ease(D.a * .5) : 0; put(sprite('kite', 170, 220, 70, 80, function (x, k) { piece(x, [0, -62, 52, 0, 0, 66, -52, 0], '#A4243D', { w: 5, edge: '#F2B71F', len: 9 }, k); thread(x, [0, -56, 0, 58, -46, 0, 46, 0], '#F2B71F', 4); thread(x, run(smooth([0, 66, 20, 90, -6, 112, 20, 136], false, 6), 9, 6), '#A4243D', 5); }), g.tx + 6 + fly * 330, y - H * s - 12 - fly * 40 + (V.calm ? 0 : Math.sin(D.when * 2) * 5), .8, .3 + Math.sin(D.when * 1.7) * .08);
    if (D.good && fly > .2) line(c, [lx + 24, y - lh - 80, g.tx + 160 + fly * 60, y - H * s + 60, g.tx + fly * 330, y - H * s - 12 - fly * 40], 'rgba(255,255,255,.8)', 3);
    if (D.help || D.good) { thread(c, run([sx, y - stickH, sx + n.b * s, y], 16, 12), '#F2B71F', 7); thread(c, run([g.tx, y - H * s, g.tx + n.c * s, y], 16, 12), '#F2B71F', 7); }
    putTag(n.a, sx - 52, y - stickH / 2 - 10, 40); putTag(n.b, sx + n.b * s / 2, y + 52, 40); putTag(n.c, g.tx + n.c * s / 2 + 20, y + 58, 46);
    if (D.t < 0) putTag('?', g.tx - Math.min(200, th * .52), y - th * .5, 60, P, '#fff'); else my(D, Math.max(200, lx - 130), Math.max(120, y - lh * .55), 48);
  }
};

// March. A balance that tells the truth.
SCENES.scale = {
  dur: function () { return 1; },
  back: function (x, D, k) {
    ground(x, 1000, GROUND.scale, { seed: 2, print: 'leaf', printColor: '#A4243D', ink: .18, size: 80 }, k);
    piece(x, smooth([-60, 1060, -60, 880, 500, 866, 1060, 880, 1060, 1060], true, 6), '#A4243D', { w: 6, print: 'buti', ink: .3 }, k);
    piece(x, smooth([470, 220, 530, 220, 548, 880, 640, 910, 360, 910, 452, 880], true, 6), '#6E4630', { w: 7, edge: '#DDB67A' }, k);
  },
  draw: function (D) {
    var n = D.n, v = value(D.given || 0), c = V.ctx, i, L = (n.k * v + n.c), R = (n.m * v + n.t), d = D.t < 0 ? 0 : clamp((L - R) / Math.max(6, n.t * .5), -1, 1), a = D.t < 0 ? (V.calm ? 0 : Math.sin(D.when * 1.6) * .015) : d * -.26 * -1 * (1 - Math.exp(-4 * D.t) * Math.cos(7 * D.t)) * D.keep;
    if (V.calm && D.t >= 0) a = d * .26;
    a = -a; // left heavy goes down on the left
    var cx = 500, cy = 236, arm = 292, lx = cx - Math.cos(a) * arm, ly = cy + Math.sin(a) * arm, rx = cx + Math.cos(a) * arm, ry = cy - Math.sin(a) * arm;
    a = -a; ly = cy + Math.sin(a) * arm; ry = cy - Math.sin(a) * arm;
    put(sprite('beam', 740, 90, 370, 45, function (x, k) { piece(x, smooth([-308, -8, -180, -16, 0, -26, 180, -16, 308, -8, 308, 10, 180, 16, 0, 22, -180, 16, -308, 10], true), '#22336B', { w: 6 }, k); }), cx, cy, 1, -a);
    put(coinS(30), cx, cy, 1);
    function pan(x, y, side) {
      var py = y + 400, k, s = shift(x, py); line(c, [x, y, x - 145 + s[0], py + s[1]], '#262124', 5); line(c, [x, y, x + 145 + s[0], py + s[1]], '#262124', 5);
      put(sprite('pan', 380, 90, 190, 20, function (z, q) { piece(z, smooth([-172, 0, 172, 0, 120, 40, 0, 54, -120, 40], true), '#D9A227', { w: 6, edge: '#6E4630' }, q); }), x, py, 1);
      var ks = side ? n.m : n.k, w = ks > 4 ? 66 : ks > 3 ? 78 : ks > 2 ? 96 : 118, lw = side ? n.t : n.c, bw = side ? 112 : 70, tot = ks * w * .82 + bw, ox = x - tot / 2;
      for (k = 0; k < ks; k++) { put(sackS(w, '#C9A671'), ox + w * .41 + k * w * .82, py + 6, 1); putTag(D.t < 0 ? '?' : label(D.given, D), ox + w * .41 + k * w * .82, py - w * .38, w * .34, P, '#fff', D.t < 0 ? 1 : pop(D.t * 2 - k * .08) * D.keep + (1 - D.keep)); }
      put(sprite('weight' + bw + '_' + lw, bw + 40, bw + 50, bw / 2 + 20, bw + 30, function (z, q) { var B = bw * .84; piece(z, smooth([-B * .5, 0, -B * .4, -B * .8, -B * .16, -B * .84, -B * .14, -B, B * .14, -B, B * .16, -B * .84, B * .4, -B * .8, B * .5, 0], true, 5), '#3E4654', { w: 5, edge: '#AEB8C8' }, q); z.fillStyle = '#fff'; z.font = '700 ' + bw * .42 + 'px ' + V.font; z.textAlign = 'center'; z.fillText(lw, 0, -B * .24); }), ox + ks * w * .82 + bw / 2, py + 6, 1);
    }
    pan(lx, ly, 0); pan(rx, ry, 1);
    put(birdS(0), 500, 214 + hop(D, 0), 1, a * -.6);
    if (D.good) { folk(2, 90, 944 + hop(D, 1), .84, 1, UP); folk(3, 910, 944 + hop(D, 2), .84, 1, UP); } else { folk(2, 90, 944, .84, D.a > 0 ? -.6 : .4); folk(3, 910, 944, .84, D.a > 0 ? -.6 : .4); }
  }
};

// April. Open the pipe and the water finds its own level.
SCENES.level = {
  dur: function () { return 2.4; },
  back: function (x, D, k) {
    ground(x, 1000, GROUND.level, { seed: 12, print: 'zig', printColor: '#F4EDDC', ink: .1, size: 60 }, k); x.save(); x.translate(850, 118); sun(x, 60, k); x.restore();
    piece(x, smooth([-60, 1060, -60, 916, 500, 906, 1060, 918, 1060, 1060], true, 6), '#6A2E1C', { w: 6, print: 'dots', ink: .2 }, k);
    var n = D.n.k, w = n > 3 ? 132 : 190, g = (1000 - n * w) / (n + 1); piece(x, box(g + w / 2, 846, 1000 - 2 * g - w, 36, 10), '#5B6675', { w: 5, edge: '#AEB8C8' }, k);
  },
  draw: function (D) {
    var n = D.n, N = n.k, w = N > 3 ? 132 : 190, gap = (1000 - N * w) / (N + 1), base = 880, mx = Math.max.apply(null, n.v), v = Math.max(0, value(D.given || 0)), top = Math.max(mx, Math.min(v, mx * 1.35)) * 1.08, H = 600, s = H / top, mean = value(D.ans), c = V.ctx, i, p = D.t < 0 ? 0 : (D.t < .4 ? 0 : 1 - Math.exp(-3.2 * (D.t - .4)) * Math.cos(V.calm ? 0 : 6 * (D.t - .4))) * D.keep;
    for (i = 0; i < N; i++) {
      var x = gap + i * (w + gap), h = (n.v[i] + (mean - n.v[i]) * p) * s;
      put(sprite('pot' + w, w + 50, H + 80, 25, H + 40, function (z, k) { piece(z, smooth([8, 0, 0, -60, 0, -H + 60, 14, -H, w - 14, -H, w, -H + 60, w, -60, w - 8, 0], true, 4), '#F4EDDC', { w: 6, edge: '#22336B', print: 'stripe', printColor: '#A9C1EA', ink: .12, size: 50 }, k); }), x, base, 1);
      water(c, x, base, w, h, '#4C86C6', D.when, 0, i); 
      if (D.t < 0 || D.help || D.good) { var oy = base - n.v[i] * s; thread(c, run([x + 14, oy, x + w - 14, oy], 12, 9), 'rgba(34,51,107,.75)', 5); }
      putTag(n.v[i], x + w / 2, base - 40, N > 3 ? 40 : 46); if (n.years) putTag(n.years[i], x + w / 2, base + 66, N > 3 ? 32 : 36, '#22336B', '#fff');
      if (i < N - 1) put(sprite('tap', 60, 60, 30, 30, function (z, k) { piece(z, oval(0, 0, 20), '#D9A227', { w: 4, edge: '#262124' }, k); thread(z, [-16, 0, 16, 0], '#262124', 6); }), x + w + gap / 2, 864, 1, 1.57 * (1 - (D.t < 0 ? 0 : ease(D.t / .4) * D.keep)));
    }
    if (D.t >= 0) { var ty = Math.max(120, base - v * s), k = out(D.t * 3) * D.keep; if (k > .02) { pinkLine(500 - 470 * k, ty, 500 + 470 * k, ty, 9); my(D, 500, ty - 52 < 60 ? ty + 52 : ty - 52, 52); } }
    else putTag('?', 500, 150, 70, P, '#fff');
  }
};

// May. Everyone calls more, and they call more.
SCENES.dance = {
  dur: fillTime,
  back: function (x, D, k) {
    ground(x, 1000, GROUND.dance, { seed: 10, print: 'bandh', printColor: '#F2B71F', ink: .16, size: 90 }, k);
    piece(x, oval(500, 505, 462), '#7A2338', { w: 7, print: 'buti', ink: .22, size: 60 }, k);
    for (var i = 0; i < 4; i++) { x.save(); x.translate(i % 2 ? 915 : 85, i < 2 ? 85 : 915); sun(x, 30, k); x.restore(); }
  },
  draw: function (D) {
    var n = D.n, c = V.ctx, rad = function (j) { return j ? 96 + (400 - 96) * (n.n === 1 ? 0 : (j - 1) / (n.n - 1)) : 0; }, i, j, N = value(D.ans), turn = V.calm ? 0 : D.when * (D.good ? .5 : .1) * Math.min(1, D.good ? D.a + .2 : 1), last = Math.pow(n.b, n.n), sz = function (j) { var q = Math.pow(n.b, j); return j ? clamp(rad(j) * TAU / q / 125, .17, .5) : .6; }, slots = [];
    if (n.n > 2) turn *= .6;
    var at = function (j, q) { var m = Math.pow(n.b, j), a = -1.5708 + (q + .5) / m * TAU + turn; return [500 + Math.cos(a) * rad(j), 505 + Math.sin(a) * rad(j) * 1]; };
    // threads from each caller to the people called
    var s = []; for (j = 0; j < n.n; j++) for (i = 0; i < Math.pow(n.b, j); i++) { var o = j ? at(j, i) : [500, 505]; for (var q = 0; q < n.b; q++) { if (j + 1 >= n.n && !D.good && !D.help && !(i === 0)) continue; var e = at(j + 1, i * n.b + q); s.push(o[0] + (e[0] - o[0]) * .22, o[1] + (e[1] - o[1]) * .22, o[0] + (e[0] - o[0]) * .78, o[1] + (e[1] - o[1]) * .78); } }
    thread(c, s, '#F2B71F', n.n > 3 ? 3 : 4.5);
    var draw1 = function (j, i, x, y, m, k) { put(who((i * 5 + j * 2) % 6, D.good ? 1 : .6, D.good || (i + j) % 2 ? UP : OPEN), x, y + 62 * m + (D.good && !V.calm ? -Math.abs(Math.sin(D.when * 6 + i * (j % 2 ? 1 : 2))) * 34 * m : 0), m * (k == null ? 1 : k), V.calm ? 0 : Math.sin(D.when * 3 + i) * .06); };
    if (!n.all) { draw1(0, 0, 500, 505, sz(0)); for (j = 1; j < n.n; j++) for (i = 0; i < Math.pow(n.b, j); i++) { var p = at(j, i); draw1(j, i, p[0], p[1], sz(j)); } for (i = 0; i < last; i++) slots.push([n.n, i]); }
    else { draw1(0, 0, 500, 505, sz(0)); for (j = 1; j <= n.n; j++) for (i = 0; i < Math.pow(n.b, j); i++) slots.push([j, i]); }
    var g = Math.max(0, value(D.given || 0)), late = Math.min(.09, 1.1 / Math.max(1, Math.min(g, slots.length * 1.6)));
    for (i = 0; i < slots.length; i++) { var u = D.t < 0 || i >= g ? 0 : pop(D.t - i * late) * D.keep, z = at(slots[i][0], slots[i][1]), m = sz(slots[i][0]); if (u < .9) put(slotS(40), z[0], z[1], m * 1.25 * (D.a > 0 && i >= g ? 1 + .15 * Math.sin(D.a * 8 + i) * Math.exp(-D.a) : 1)); if (u > 0) draw1(slots[i][0], i, z[0], z[1], m, u); }
    for (i = slots.length; i < Math.min(g, slots.length + 60); i++) { var r = rng(i), side = i % 4, w = pop(D.t - i * late) * D.keep; if (w > 0) draw1(1, i, side < 2 ? 40 + r() * 170 : 790 + r() * 170, side % 2 ? 60 + r() * 130 : 830 + r() * 130, .26, w); }
    if (!n.all) for (j = 1; j < n.n; j++) if (D.help || j === 1) putTag(Math.pow(n.b, j), 500 + rad(j) * .72, 505 - rad(j) * .74, 34);
    if (D.t >= 0) my(D, 500, 56, 54); else putTag('?', 500, 56, 60, P, '#fff');
  }
};

// ---- three pictures that are not sums ----
var CROP = { rice: ['#F4EDDC', 3], peanut: ['#D99A5B', 2], millet: ['#EBC95A', 1] }, ORDER = ['rice', 'peanut', 'millet'];
SCENES.choose = {
  dur: function () { return 0; },
  back: function (x, D, k) { SCENES.sow.back(x, D, k); for (var i = 0; i < 3; i++) piece(x, oval(190 + i * 310, 812, 128, 46), '#5A3521', { w: 5, edge: '#C98F5E' }, k); },
  spot: function (i) { return [190 + i * 310, 806]; },
  draw: function (D) {
    for (var i = 0; i < 3; i++) {
      var c = CROP[ORDER[i]], x = 190 + i * 310, on = D.pick === ORDER[i], b = V.calm ? 0 : Math.sin(D.when * 2.2 + i * 1.4) * .05, up = on ? pop(D.when - D.at) * .22 : 0;
      put(plantS(ORDER[i], 330), x, 806, 1 + up, b * .6);
      for (var j = 0; j < 3; j++) put(rainDrop(j < c[1]), x + (j - 1) * 58, 372 + (V.calm || j >= c[1] ? 0 : Math.sin(D.when * 3 - j * .8 + i) * 6), 1);
      putTag(D.names[i], x, 904, 50, on ? P : null, on ? '#fff' : null);
    }
  }
};
function rainDrop(full) { return sprite('rd' + full, 60, 76, 30, 46, function (x, k) { var d = smooth([0, -36, 16, -8, 20, 8, 0, 24, -20, 8, -16, -8], true); if (full) piece(x, d, '#6FA0E0', { w: 4 }, k); else thread(x, run(d, 9, 7, null, true), 'rgba(255,240,215,.5)', 3.4); }); }
function plantS(kind, h) { return sprite('plant' + kind + h, h * .9, h * 1.25, h * .45, h * 1.15, function (x, k) {
  var g = kind === 'peanut' ? '#5E9A4C' : '#7FB069', c = CROP[kind][0], i, a;
  for (i = -2; i < 3; i++) { a = i * .2; line(x, [0, 0, i * h * .05, -h * .4, Math.sin(a) * h * .8, -Math.cos(a) * h * (.92 - Math.abs(i) * .09)], g, h * .022); }
  for (i = -2; i < 3; i++) { a = i * .2; var X = Math.sin(a) * h * .8, Y = -Math.cos(a) * h * (.92 - Math.abs(i) * .09), q;
    if (kind === 'rice') for (q = 0; q < 6; q++) { x.save(); x.translate(X + (i || .6) * q * h * .012, Y + q * h * .034 - h * .02); x.rotate((q % 2 ? .6 : -.6)); piece(x, oval((q % 2 ? 1 : -1) * h * .014, 0, h * .013, h * .03, 12), c, { w: 2, edge: 0 }, k); x.restore(); }
    else if (kind === 'millet') piece(x, smooth([X, Y - h * .16, X + h * .035, Y - h * .06, X + h * .024, Y + h * .06, X - h * .024, Y + h * .06, X - h * .035, Y - h * .06], true), c, { w: 3, print: 'dots', size: 12, ink: .8, printColor: '#9A6A1E', edge: 0 }, k);
    else for (q = 0; q < 2; q++) piece(x, oval(X * (.6 + q * .4), Y * (.6 + q * .4), h * .07, h * .045, 16), q ? '#8CC070' : '#6FAE58', { w: 3, edge: 0 }, k); }
  if (kind === 'peanut') for (i = 0; i < 4; i++) piece(x, smooth([-h * .05, 0, -h * .03, -h * .025, 0, -h * .015, h * .03, -h * .025, h * .05, 0, h * .03, h * .025, 0, h * .015, -h * .03, h * .025].map(function (v, j) { return v + (j % 2 ? h * .035 : (i - 1.5) * h * .12); }), true), c, { w: 2.6, edge: 0 }, k);
}); }
// October opens with what the rain left standing: a hundred plants of each kind.
SCENES.harvest = {
  dur: function () { return 0; },
  back: function (x, D, k) { ground(x, 1000, '#7A4C30', { seed: 4, row: 46, thread: mix('#7A4C30', '#ffffff', .22) }, k); },
  draw: function (D) {
    for (var i = 0; i < 3; i++) {
      var y = 70 + i * 305, kind = ORDER[i], on = kind === D.year.crop, n = Math.round(D.crops[kind] * 100), c = CROP[kind][0], j;
      put(sprite('field' + on, 780, 300, 10, 10, function (x, k) { piece(x, box(0, 0, 740, 262, 12), on ? '#5E3823' : '#6A432C', { w: 6, edge: on ? P : '#C98F5E', len: on ? 22 : 14 }, k); }), 224, y, 1);
      for (j = 0; j < 100; j++) { var ripe = (j * 37 + 11) % 100 < n, u = pop(D.when - D.at - .2 - i * .25 - (j % 20) * .02); put(ripe ? ear(kind, c) : dead(), 224 + 38 + (j % 20) * 35, y + 58 + Math.floor(j / 20) * 47, u, V.calm || !ripe ? 0 : Math.sin(D.when * 2 + j) * .08); }
      put(plantS(kind, 150), 112, y + 190, 1); putTag(n, 112, y + 226, 54, on ? P : null, on ? '#fff' : null, pop(D.when - D.at - .8 - i * .25));
    }
  }
};
function ear(kind, c) { return sprite('ear' + kind, 40, 60, 20, 50, function (x, k) { line(x, [0, 0, 0, -26], '#8CC070', 4); piece(x, oval(0, -32, kind === 'peanut' ? 11 : 8, 14, 14), c, { w: 2.4, edge: 0 }, k); }); }
function dead() { return sprite('dead', 40, 40, 20, 30, function (x) { line(x, [0, 0, 2, -9, 11, -13], '#A98B6A', 3.4); }); }
// January closes with the same loan, a year on, from two lenders.
SCENES.debt = {
  dur: function () { return 0; },
  back: function (x, D, k) { SCENES.loan.back(x, D, k); },
  draw: function (D) {
    var p = D.owe.p, m = clamp((D.when - D.at - .5) / 4 * 12, 0, 12), a = p * Math.pow(1 + D.owe.r / 100, m), b = p * (1 + .07 * m / 12), top = p * Math.pow(1 + D.owe.r / 100, 12), i, s = 500 / top, st = 22;
    [[290, a, 5, '#D9A227', D.names[0]], [710, b, 3, '#7FA58A', D.names[1]]].forEach(function (q, z) {
      var H = q[1] * s, base = p * s, n = Math.ceil(H / st);
      for (i = 0; i < n; i++) { var y = 844 - (i + 1) * st, over = (i + .5) * st > base; put(sprite('slab' + (over ? 'o' : '') + z, 240, 50, 120, 6, function (x, k) { piece(x, box(-96, 0, 192, 24, 10), over ? (z ? '#C9CDD4' : '#A4243D') : q[3], { w: 4, edge: 0 }, k); thread(x, [-70, 12, -40, 12, -20, 12, 10, 12, 30, 12, 60, 12], 'rgba(255,255,255,.5)', 3.4); }), q[0] + Math.sin(i * 2.3) * 4, y, i === n - 1 ? .96 : 1); }
      putTag('₹' + Math.round(q[1]), q[0], 844 - n * st - 46, 58, z ? null : P, z ? null : '#fff'); putTag(q[4], q[0], 940, 42);
    });
    folk(5, 500, 838, 1.05, m > 6 ? 1 : .5, m > 6 ? UP : OPEN); for (i = 0; i < 12; i++) put(i < m ? coinS(15) : slotS(16), 500 + (i - 5.5) * 44, 74, 1);
  }
};
export { ORDER };

export function ready(name, D) { // fills in what every scene needs before drawing
  D.a = D.t < 0 ? 0 : Math.max(0, D.t - SCENES[name].dur(D)); return D;
}
