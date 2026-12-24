// The first screen. A village is chalked on yellow cloth. Pull the needle and it sews itself.
import { V, put, sprite, shift, look, cloth, letters, pop, clamp, Spring } from './stage.js';
import { canvas, thread, run, smooth, DYE, piece, oval } from './cloth.js';
import { C } from './scenes.js';
import { sun, tree, needle } from './shapes.js';
import * as snd from './sound.js';

var H = { p: 0, to: 0, auto: 0, done: 0, held: 0, items: [], path: [], segs: [], born: 0 }, ny = new Spring(0, 90, 9), nx = new Spring(0, 90, 9), last = 0;
export { H };

function trees(h, c, f, s) { return sprite('tree' + h + c, h * 1.1, h * 1.16, h * .55, h * 1.1, function (x, k) { tree(x, h, c, k, f, s); }); }
function suns(r) { return sprite('sun' + r, r * 3.6, r * 3.6, r * 1.8, r * 1.8, function (x, k) { sun(x, r, k); }); }
function cloud() { return sprite('cloud', 250, 130, 125, 80, function (x, k) { piece(x, smooth([-110, 26, -100, -12, -58, -18, -34, -56, 20, -54, 42, -24, 92, -22, 110, 20, 50, 34, -50, 36], true), '#F4EDDC', { w: 5, print: 'buti', ink: .3, size: 34, printColor: DYE.neel }, k); }); }

// The same picture as a chalk outline: the cloth that is still to come.
var chalks = {};
export function chalk(s) {
  var id = s.c.width + 'x' + s.c.height + '|' + s.id; if (chalks[id]) return chalks[id];
  var w = s.c.width, h = s.c.height, t = Math.max(1.4, 2.6 * V.K), c = canvas(w, h), x = c.getContext('2d'), i;
  for (i = 0; i < 12; i++) x.drawImage(s.c, Math.cos(i * .5236) * t, Math.sin(i * .5236) * t);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-out'; for (i = 0; i < 3; i++) x.drawImage(s.c, 0, 0);
  x.lineWidth = 3.2 * V.K; x.strokeStyle = '#000'; for (i = -h; i < w + h; i += 13 * V.K) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h * .4, h); x.stroke(); }
  return chalks[id] = { c: c, w: s.w, h: s.h, ox: s.ox, oy: s.oy };
}

export function layout(word1, word2) { H.base = null;
  var w = V.w, h = V.h, tall = w < h * .95, i, m = tall ? clamp(Math.min(w / 640, h / 1250), .34, .9) : clamp(Math.min(h / 960, w / 1500), .3, 1.15);
  V.K = V.d * m; chalks = {}; H.m = m; H.tall = tall;
  var ctx = V.ctx; ctx.font = '700 100px ' + V.font; var a = ctx.measureText(word1).width, b = ctx.measureText(word2).width;
  // letters
  H.words = canvas(w * V.d, h * V.d); var x = H.words.getContext('2d'); V.ctx = x; look(0, 0, 1); cloth(DYE.haldi, 0, 0, w, h, 1); V.ctx = ctx; x.setTransform(V.d, 0, 0, V.d, 0, 0); var base;
  if (tall) { var px = Math.min((w - 36) / Math.max(a, b) * 100, h * .15); base = Math.max(66, h * .1) + px * .8; letters(x, word1, w / 2, base, px, V.font, DYE.lal, { align: 'center', print: 'buti', ink: .28 }, V.d); letters(x, word2, w / 2, base + px * .98, px, V.font, DYE.neel, { align: 'center', print: 'dots', ink: .2 }, V.d); H.low = base + px * 1.3; }
  else { var gap = 24, s = Math.min((w * .86) / (a + b + gap) * 100, h * .28), tw = (a + b + gap) * s / 100, X = (w - tw) / 2; base = Math.max(74, h * .12) + s * .8; letters(x, word1, X, base, s, V.font, DYE.lal, { print: 'buti', ink: .28 }, V.d); letters(x, word2, X + (a + gap) * s / 100, base, s, V.font, DYE.neel, { print: 'dots', ink: .2 }, V.d); H.low = base + s * .4; }
  // the line the needle follows, in css pixels
  var y1, y2, P = [];
  if (tall) { y1 = H.low + (h - 74 - H.low) * .47; y2 = h - 84; var r = (y2 - y1) / 2; P = [w * .1, y1 + 8, w * .3, y1 - 10, w * .55, y1 + 8, w * .78, y1 - 4]; for (i = 0; i <= 8; i++) { var q = -1.5708 + i / 8 * 3.1416; P.push(w * .82 + Math.cos(q) * Math.min(r, w * .13), y1 + r + Math.sin(q) * r); } P.push(w * .6, y2 + 6, w * .4, y2 - 8, w * .2, y2 + 4, w * .1, y2 - 60 * 0); }
  else { y1 = h - Math.max(84, h * .13); P = [w * .06, y1 - 6, w * .2, y1 + 12, w * .38, y1 - 14, w * .56, y1 + 10, w * .74, y1 - 14, w * .94, y1 + 4]; }
  H.mid = y1 + 58; H.path = smooth(P, false, 14); H.len = [0]; for (i = 2; i < H.path.length; i += 2) { var dx = H.path[i] - H.path[i - 2], dy = H.path[i + 1] - H.path[i - 1]; H.len.push(H.len[H.len.length - 1] + Math.sqrt(dx * dx + dy * dy)); }
  H.total = H.len[H.len.length - 1]; var L = clamp(18 * m, 9, 17); H.segs = run(H.path, L, L * .62); H.w = Math.max(3.4, 6 * m);
  var on = function (u, dy, sp, k, z) { return { u: u, dy: dy || 0, s: sp, k: k || 1, z: z || 0, at: 0 }; }, F = C, W = F.who;
  if (tall) H.items = [
    on(.06, 0, function () { return F.hut(230, '#A4243D', '#C9A24A'); }), on(.15, 4, function (g) { return W(0, g ? 1 : .6, g ? F.UP : null); }, .92, 1), on(.24, 0, function () { return trees(300, '#2F6B45', '#A4243D', 4); }), on(.335, 4, function (g) { return W(1, g ? 1 : .6, g ? F.UP : null); }, .92, 1),
    on(.67, 0, function () { return F.goat('#F4EDDC', 0); }, 1.05, 1), on(.75, 4, function (g) { return W(4, g ? 1 : .6, g ? F.UP : null); }, .92), on(.845, 0, function () { return F.hut(230, '#22336B', '#B98B3C'); }), on(.94, 2, function (g) { return F.sack(110); }, 1, 1)];
  else H.items = [
    on(.05, 0, function () { return F.hut(270, '#A4243D', '#C9A24A'); }), on(.155, 4, function (g) { return W(0, g ? 1 : .6, g ? F.UP : null); }, 1.05, 1), on(.235, 0, function () { return trees(370, '#2F6B45', '#A4243D', 4); }), on(.33, 2, function () { return F.goat('#F4EDDC', 0); }, 1.1, 1), on(.41, 4, function (g) { return W(3, g ? 1 : .6, g ? F.UP : null); }, 1.05),
    on(.52, 0, function () { return F.hut(300, '#22336B', '#B98B3C'); }), on(.625, 4, function (g) { return W(4, g ? 1 : .6, g ? F.UP : null); }, 1.05, 1), on(.7, 2, function () { return F.sack(120); }, 1, 1), on(.79, 0, function () { return trees(420, '#3F8A52', null, 6); }), on(.88, 4, function (g) { return W(1, g ? 1 : .6, g ? F.UP : null); }, 1.05), on(.95, 2, function () { return F.goat('#8A6A56', 0); }, 1, 1)];
  var sky = tall ? H.low + 30 : H.low + (y1 - H.low) * .22;
  H.sky = tall ? [{ u: .3, x: w * .84, y: sky + 14, s: function () { return suns(52); } }, { u: .12, x: w * .2, y: sky + 6, s: cloud }] : [{ u: .3, x: w * .93, y: sky - 10, s: function () { return suns(70); } }, { u: .2, x: w * .13, y: sky + 6, s: cloud }, { u: .6, x: w * .69, y: sky + 20, s: cloud }, { u: .45, x: w * .47, y: sky + 40, s: function () { return F.bird(0); } }];
}
export function at(u) { // a point on the line
  var d = clamp(u, 0, 1) * H.total, i = 1; while (i < H.len.length - 1 && H.len[i] < d) i++;
  var f = (d - H.len[i - 1]) / (H.len[i] - H.len[i - 1] || 1), k = i * 2; return [H.path[k - 2] + (H.path[k] - H.path[k - 2]) * f, H.path[k - 1] + (H.path[k + 1] - H.path[k - 1]) * f, Math.atan2(H.path[k + 1] - H.path[k - 1], H.path[k] - H.path[k - 2])];
}
export function pullTo(x, y) { // move the needle on toward the finger
  if (H.done) return; var best = H.to, b = 1e9, u, p, d;
  for (u = H.to; u <= Math.min(1, H.to + .24); u += .008) { p = at(u); d = Math.abs(p[0] - x) + Math.abs(p[1] - y) * .45; if (d < b) { b = d; best = u; } }
  if (best > .975) best = 1; H.to = best; p = at(H.to); nx.to = clamp((x - p[0]) * .35, -40, 40); ny.to = clamp((y - p[1]) * .5, -70, 60);
}
export function release() { nx.to = ny.to = 0; }
export function keepSewn() { H.items.concat(H.sky).forEach(function (i) { if (H.done || H.p > 0 && H.p >= i.u) i.at = -9; }); } // after a change of size, what was sewn stays sewn
export function reset(full) { H.p = H.to = full ? 1 : 0; H.done = full ? 1 : 0; H.auto = 0; H.items.concat(H.sky || []).forEach(function (i) { i.at = full ? -9 : 0; }); H.doneAt = full ? -9 : 0; }
export function draw(now, dt) {
  var was = H.p, i, c = V.ctx, m = H.m;
  if (H.auto && !H.done) H.to = Math.min(1, H.to + dt / 2.6);
  H.p += clamp((H.to - H.p) * Math.min(1, dt * 9), 0, dt * 1.3); if (H.to === 1 && H.p > .992) H.p = 1;
  var n0 = Math.floor(was * H.segs.length / 4), n = Math.floor(H.p * H.segs.length / 4); if (n > n0 && now - last > .05) { snd.stitch(); last = now; }
  if (H.p === 1 && !H.done) { H.done = 1; H.doneAt = now; snd.finish(); if (H.onDone) H.onDone(); }
  look(0, 0, 1);
  // while the needle waits, only the cloth around it is drawn again
  var waits = !H.done && H.p < .002 && !H.auto, kept = waits && H.base && H.base.width === V.cv.width && H.base.height === V.cv.height;
  if (kept) { c.save(); c.beginPath(); c.rect(H.box[0], H.box[1], H.box[2], H.box[3]); c.clip(); c.drawImage(H.base, 0, 0, V.w, V.h); c.restore(); needleAt(now, dt, m, c, waits); return; }
  c.drawImage(H.words, 0, 0, V.w, V.h);
  function show(it, x, y, k, born, bounce) {
    var u = it.at ? pop(now - it.at) : 0, sp = it.s(H.done), z = m * k;
    if (u < .7) { var q = chalk(sp); put(q, x, y, z, 0, 1, .9 * (1 - u)); }
    if (u > 0) { var j = H.done && !V.calm && bounce ? -Math.abs(Math.sin((now - H.doneAt) * 4.4 + bounce)) * 30 * m * Math.exp(-(now - H.doneAt) * .5) : 0; put(sp, x, y + j, z * u, V.calm ? 0 : Math.sin(now * 1.3 + x) * .014); }
  }
  // the sprites are drawn in village units, scaled by m
  H.sky.forEach(function (s, i) { if (!s.at && H.p > s.u) { s.at = now; snd.pluck(5 + i, 0, .18); } show(s, s.x, s.y + (V.calm || !s.at ? 0 : Math.sin(now * .8 + i) * 4), 1, 0, 0); });
  var note = 0; H.items.forEach(function (t, i) { if (!t.at && H.p >= t.u) { t.at = now; snd.pluck(i % 9, 0, .26); } });
  [0, 1].forEach(function (z) { H.items.forEach(function (t, i) { if (t.z !== z) return; var p = at(t.u); show(t, p[0], p[1] + t.dy * m, t.k, 0, i + 1); }); });
  // thread already sewn, then the loose end up to the needle
  c.save(); thread(c, moveSegs(H.segs, n), DYE.rani, H.w); c.restore();
  if (H.p < 1) thread(c, H.segs.slice(n * 4), 'rgba(255,255,255,.55)', H.w * .5);
  if (waits) { H.base = H.base || document.createElement('canvas'); H.base.width = V.cv.width; H.base.height = V.cv.height; H.base.getContext('2d').drawImage(V.cv, 0, 0); } else H.base = null;
  needleAt(now, dt, m, c, waits);
}
function needleAt(now, dt, m, c, waits) {
  var i; nx.step(dt); ny.step(dt);
  var p = at(H.p), idle = H.p < .01 && !V.calm ? Math.sin(now * 3) * 7 * (Math.sin(now * .7) > -.2 ? 1 : 0) : 0, L = clamp(150 * m, 74, 140), tip = [p[0] + nx.v + idle + (H.done ? 0 : 10), p[1] + ny.v - 16 - Math.abs(idle) * .4], ang = clamp(-.5 + ny.v * .006 + (H.tall && H.p > .45 ? 0 : 0), -1.2, .5);
  if (!H.done) {
    var dir = H.tall && H.p > .42 ? -1 : 1, ex = tip[0] - dir * Math.cos(ang) * L * .1, ey = tip[1], tx = tip[0], ty = tip[1];
    // the needle leads, its eye trails; the thread runs from the last stitch through the eye
    var eye = [tx + dir * 6, ty], point = [eye[0] + dir * L * Math.cos(ang), eye[1] + L * Math.sin(ang)];
    c.lineCap = 'round'; for (i = 0; i < 2; i++) { c.beginPath(); c.moveTo(p[0], p[1] + (i ? 0 : 3)); c.quadraticCurveTo(p[0] + dir * 4, p[1] + 26 * m - ny.v * .3 + (i ? 0 : 3), eye[0], eye[1] + (i ? 0 : 3)); c.strokeStyle = i ? DYE.rani : 'rgba(24,8,12,.3)'; c.lineWidth = H.w * .8; c.stroke(); }
    c.save(); c.translate(point[0], point[1]); c.rotate(Math.atan2(eye[1] - point[1], eye[0] - point[0])); needle(c, L); c.restore();
    H.needle = [(eye[0] + point[0]) / 2, (eye[1] + point[1]) / 2];
    if (waits) { var X = [p[0], eye[0], point[0]], Y = [p[1], p[1] + 26 * m - ny.v * .3, eye[1], point[1]], x0 = Math.min.apply(0, X) - 26, y0 = Math.min.apply(0, Y) - 26; H.box = [x0, y0, Math.max.apply(0, X) + 26 - x0, Math.max.apply(0, Y) + 26 - y0]; }
  }
}
function moveSegs(s, n) { var o = [], i; for (i = 0; i < n * 4; i += 4) { var a = shift(s[i], s[i + 1]), b = shift(s[i + 2], s[i + 3]); o.push(s[i] + a[0], s[i + 1] + a[1], s[i + 2] + b[0], s[i + 3] + b[1]); } return o; }
