// The stage: one canvas, a camera, a cache of cloth pictures, and the feel of
// cloth under a finger. Anything drawn with put() is pulled along when you drag
// near it, and springs back when you let go.
import { canvas, piece, letters, box, thread, run, DYE, light } from './cloth.js';
import { rng } from './rng.js';

export var V = { w: 0, h: 0, d: 1, ctx: null, cv: null, ox: 0, oy: 0, z: 1, K: 1, now: 0, font: 'Quilt', calm: false, cap: 2 };
var pull = { x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, tx: 0, ty: 0, on: 0, live: 0 }, store = {}, count = 0;

export function mount(cv) {
  V.cv = cv; V.ctx = cv.getContext('2d', { alpha: false }) || cv.getContext('2d');
  V.calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
}
export function size(w, h) {
  var d = Math.min(window.devicePixelRatio || 1, w * h > 1500000 ? Math.min(1.25, V.cap) : V.cap);
  if (w * d > 2600) d = 2600 / w;
  V.w = w; V.h = h; V.d = d; V.cv.width = Math.round(w * d); V.cv.height = Math.round(h * d);
  V.cv.style.width = w + 'px'; V.cv.style.height = h + 'px';
}
export function forget() { store = {}; count = 0; }
export function look(ox, oy, z) { V.ox = ox; V.oy = oy; V.z = z; V.ctx.setTransform(z * V.d, 0, 0, z * V.d, ox * V.d, oy * V.d); }

export function grab(x, y) { pull.x = x; pull.y = y; pull.tx = pull.ty = 0; pull.on = 1; pull.live = 1; }
export function drag(x, y) {
  if (!pull.on) return;
  var dx = x - pull.x, dy = y - pull.y, l = Math.sqrt(dx * dx + dy * dy) || 1, m = 90 * (1 - Math.exp(-l / 120)); // cloth gets harder to stretch
  pull.tx = dx / l * m; pull.ty = dy / l * m;
}
export function drop() { pull.on = 0; pull.tx = pull.ty = 0; }
export function isPulled() { return pull.live; }
export function brush(x, y, dx, dy) { if (pull.on) return; pull.x = x; pull.y = y; pull.vx += clamp(dx, -30, 30) * 7; pull.vy += clamp(dy, -30, 30) * 7; pull.live = 1; } // a mouse passing over the cloth
export function poke(x, y, dx, dy) { pull.x = x; pull.y = y; pull.dx = dx; pull.dy = dy; pull.vx = pull.vy = 0; pull.on = 0; pull.tx = pull.ty = 0; pull.live = 1; }
export function tick(dt) {
  if (!pull.live) return;
  var n = Math.max(1, Math.ceil(dt / .008)), h = dt / n, s = pull.on ? 520 : 260, c = pull.on ? 34 : 11;
  while (n--) {
    pull.vx += ((pull.tx - pull.dx) * s - pull.vx * c) * h; pull.vy += ((pull.ty - pull.dy) * s - pull.vy * c) * h;
    pull.dx += pull.vx * h; pull.dy += pull.vy * h;
  }
  if (!pull.on && Math.abs(pull.dx) + Math.abs(pull.dy) + Math.abs(pull.vx) * .05 + Math.abs(pull.vy) * .05 < .2) pull.live = pull.dx = pull.dy = pull.vx = pull.vy = 0;
}
export function shift(x, y) { // how far the cloth at x,y has been pulled, in local units
  if (!pull.live) return [0, 0, 0];
  var a = V.ox + x * V.z - pull.x, b = V.oy + y * V.z - pull.y, q = Math.exp(-(a * a + b * b) / 16200);
  return [pull.dx * q / V.z, pull.dy * q / V.z, pull.dx * q * .004];
}

export function sprite(key, w, h, ox, oy, draw, over) {
  var K = V.K * (over || 1), id = key + '@' + K.toFixed(3), s = store[id];
  if (s) return s;
  if (++count > 700) { store = {}; count = 0; }
  var c = canvas(w * K, h * K), x = c.getContext('2d');
  x.scale(K, K); x.translate(ox, oy); draw(x, K);
  return store[id] = { id: id, c: c, w: c.width / K, h: c.height / K, ox: ox, oy: oy };
}
export function put(s, x, y, m, turn, fx, a) {
  if (m == null) m = 1;
  if (m <= .002 && m >= -.002) return;
  var c = V.ctx, p = shift(x, y - s.oy * m * .4);
  c.save(); c.translate(x + p[0], y + p[1]); c.rotate((turn || 0) + p[2]); c.scale(m * (fx || 1), m); if (a != null) c.globalAlpha *= Math.max(0, Math.min(1, a));
  c.drawImage(s.c, -s.ox, -s.oy, s.w, s.h); c.restore();
}

// A little cotton label with a number or word on it.
export function tag(text, px, bg, ink) {
  text = String(text); bg = bg || DYE.kora;
  return sprite('tag' + text + px + bg + (ink || ''), text.length * px * .95 + px * 1.7, px * 2.1, 0, 0, function (x, k) {
    x.font = '700 ' + px + 'px ' + V.font; var w = Math.max(x.measureText(text).width + px * .95, px * 1.5), W = text.length * px * .95 + px * 1.7;
    x.translate((W - w) / 2, px * .3);
    piece(x, box(0, 0, w, px * 1.36, px * .2), bg, { w: px * .13, len: px * .2, gap: px * .15, edge: light(bg) ? DYE.aasman : 'rgba(255,255,255,.75)', in: px * .13 }, k);
    x.fillStyle = ink || (light(bg) ? DYE.kajal : '#fff'); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(text, w / 2, px * 1.02);
  });
}
export function putTag(text, x, y, px, bg, ink, m, turn) { var s = tag(text, px, bg, ink); s.ox = s.w / 2; s.oy = s.h / 2; put(s, x, y, m, turn); }

export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function ease(p) { p = clamp(p, 0, 1); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
export function out(p) { p = clamp(p, 0, 1); return 1 - Math.pow(1 - p, 3); }
export function pop(u) { return u <= 0 ? 0 : V.calm ? Math.min(1, u * 5) : 1 - Math.exp(-9 * u) * Math.cos(15 * u); }
export function settle(p, u) { return ease(p) + (p >= 1 && !V.calm ? Math.exp(-5 * u) * Math.sin(16 * u) * .06 : 0); } // arrives, then rocks
export function Spring(v, k, c) { this.v = this.to = v; this.s = 0; this.k = k || 120; this.c = c || 13; }
Spring.prototype.step = function (dt) { var n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; while (n--) { this.s += ((this.to - this.v) * this.k - this.s * this.c) * h; this.v += this.s * h; } return this.v; };
Spring.prototype.still = function () { return Math.abs(this.to - this.v) < .001 && Math.abs(this.s) < .01; };

// Quilted cloth that repeats, for anything bigger than a patch.
var tiles = {};
export function quilting(color, k, st) {
  var id = color + k.toFixed(2) + (st || ''); if (tiles[id]) return tiles[id];
  var n = 240, c = canvas(n * k, n * k), x = c.getContext('2d'), kk = c.width / n; x.scale(kk, kk);
  x.fillStyle = color; x.fillRect(0, 0, n, n);
  var r = rng(4), seg = [];
  for (var y = 15; y < n; y += 30) {
    x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(0, y + 1, n, 7); x.fillStyle = 'rgba(255,255,255,.09)'; x.fillRect(0, y - 8, n, 7);
    for (var i = 0; i < 12; i++) { var q = i * 20 + (y / 30 % 2 | 0) * 10 + 3 + (r() - .5) * 2; seg.push(q, y + (r() - .5), q + 10, y + (r() - .5)); }
  }
  thread(x, seg, st || (light(color) ? 'rgba(255,255,255,.62)' : 'rgba(255,255,255,.2)'), 2.2);
  return tiles[id] = c;
}
export function cloth(color, x, y, w, h, scale) { // fill a rectangle, in local units
  var c = V.ctx, k = V.d, t = quilting(color, k); c.save(); c.translate(x, y); var f = (scale || 1) / k; c.scale(f, f); c.fillStyle = c.createPattern(t, 'repeat'); c.fillRect(0, 0, w / f, h / f); c.restore();
}
export { letters };
