// The people, animals and things of the village, each cut from a few pieces of cloth.
// Every shape is drawn around its own origin; feet and bases sit at y = 0.
import { DYE, mix, light, piece, thread, run, rows, smooth, oval, box, dense, moved } from './cloth.js';
import { rng } from './rng.js';

var SKIN = ['#8C5A3C', '#7A4A30', '#9C6A48'], HAIR = '#241C1E';
function st(ctx, p, c, w, len, gap) { thread(ctx, run(p, len || w * 2.6, gap || w * 1.6, rng(9)), c, w); }
function line(ctx, p, c, w) { // a solid cord
  ctx.lineCap = ctx.lineJoin = 'round';
  for (var q = 0; q < 2; q++) {
    ctx.beginPath(); ctx.moveTo(p[0] + (q ? 0 : w * .15), p[1] + (q ? 0 : w * .4)); for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i] + (q ? 0 : w * .15), p[i + 1] + (q ? 0 : w * .4));
    ctx.strokeStyle = q ? c : 'rgba(24,8,12,.3)'; ctx.lineWidth = w; ctx.stroke();
  }
}
export function limb(ctx, p, c, w) {
  line(ctx, p, c, w); ctx.beginPath(); ctx.moveTo(p[0] - w * .12, p[1] - w * .22); for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i] - w * .12, p[i + 1] - w * .22);
  ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = w * .3; ctx.stroke();
}

// who: {sari, blouse, print, man, child, skin, bun}; mood -1..1; arms: [lx,ly,rx,ry] hand positions
export function person(ctx, who, mood, arms, k) {
  var skin = SKIN[who.skin || 0], c = who.sari, b = who.blouse || DYE.kora, i;
  arms = arms || [-46, -62, 46, -62];
  function arm(sx, hx, hy) { limb(ctx, [sx, -112, (sx * 1.5 + hx) / 2 + (hx < 0 ? -9 : 9), (-112 + hy) / 2 + 6, hx, hy], skin, 13); }
  if (who.man) { limb(ctx, [-15, -44, -17, -4], skin, 15); limb(ctx, [15, -44, 17, -4], skin, 15); }
  if (!who.man) piece(ctx, oval(0, -158, 31, 33), HAIR, { edge: 0, w: 4 }, k);
  if (who.bun) piece(ctx, oval(27, -152, 14, 14), HAIR, { edge: 0, w: 4 }, k);
  arm(-26, arms[0], arms[1]); arm(26, arms[2], arms[3]);
  if (who.man) {
    piece(ctx, smooth([-34, -70, -38, -26, -8, -20, 0, -46, 8, -20, 38, -26, 34, -70], true), DYE.kora, { w: 4, edge: DYE.aasman }, k);
    piece(ctx, smooth([-13, -130, -36, -120, -35, -86, -39, -48, 0, -45, 39, -48, 35, -86, 36, -120, 13, -130], true), c, { w: 4, print: who.print, size: 26, seed: 5 }, k);
  } else {
    piece(ctx, smooth([-13, -130, -36, -119, -31, -80, -46, -30, -52, 0, 0, 4, 52, 0, 46, -30, 31, -80, 36, -119, 13, -130], true), c, { w: 4, print: who.print, size: 26, seed: 5 }, k);
    piece(ctx, smooth([10, -131, 35, -121, 22, -92, -30, -52, -45, -28, -42, -58, -20, -92], true), b, { w: 3.4, print: who.print2, size: 20, seed: 2 }, k);
  }
  piece(ctx, oval(0, -154, 26, 28), skin, { edge: 0, w: 4 }, k);
  if (who.man) piece(ctx, smooth(who.cap ? [-28, -164, -24, -186, 0, -194, 24, -186, 28, -164, 0, -169] : [-28, -156, -26, -180, 0, -190, 26, -180, 28, -156, 18, -170, -10, -174], true), who.cap || HAIR, { edge: who.cap ? undefined : 0, w: 3.6 }, k);
  else { ctx.beginPath(); ctx.moveTo(0, -183); ctx.quadraticCurveTo(-24, -180, -27, -154); ctx.quadraticCurveTo(-18, -172, 0, -174); ctx.quadraticCurveTo(18, -172, 27, -154); ctx.quadraticCurveTo(24, -180, 0, -183); ctx.fillStyle = HAIR; ctx.fill(); }
  // face
  var ink = '#1B1214'; ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = 3.6;
  for (i = -1; i < 2; i += 2) { ctx.beginPath(); ctx.moveTo(i * 10, -156); ctx.lineTo(i * 10, -151); ctx.stroke(); }
  ctx.lineWidth = 2.6; ctx.beginPath(); var m = mood == null ? .7 : mood; ctx.moveTo(-8, -141 - m * 1.5); ctx.quadraticCurveTo(0, -141 + m * 7, 8, -141 - m * 1.5); ctx.stroke();
  if (m < -.2) { ctx.beginPath(); ctx.moveTo(-14, -162); ctx.lineTo(-7, -165); ctx.moveTo(14, -162); ctx.lineTo(7, -165); ctx.stroke(); }
  if (!who.man) { ctx.beginPath(); ctx.arc(0, -165, 2.8, 0, 7); ctx.fillStyle = DYE.lal; ctx.fill(); }
}
export var FOLK = [
  { sari: '#A4243D', blouse: '#F2B71F', print: 'buti', bun: 1 },
  { sari: '#2F6B45', man: 1, cap: '#F4EDDC', print: 'stripe', skin: 1 },
  { sari: '#F2B71F', blouse: '#22336B', print: 'dots', skin: 2, bun: 1 },
  { sari: '#22336B', man: 1, print: 'check', skin: 0 },
  { sari: '#7B3F8C', blouse: '#F4EDDC', print: 'leaf', skin: 1, bun: 1 },
  { sari: '#A9C1EA', man: 1, cap: '#A4243D', print: 'dots', skin: 2 }
];

export function goat(ctx, c, k, look) {
  var d = mix(c, '#241C1E', .35);
  [-34, -22, 26, 38].forEach(function (x, i) { limb(ctx, [x, -40, x + (i % 2 ? 3 : -3), -3], d, 9); });
  piece(ctx, smooth([-52, -78, -58, -52, -40, -34, 0, -30, 40, -34, 54, -52, 50, -80, 0, -86], true), c, { w: 4, print: 'dots', size: 30, ink: .3 }, k);
  piece(ctx, smooth([-56, -80, -66, -92, -58, -72], true), c, { w: 3, edge: 0 }, k);
  ctx.save(); ctx.translate(50, -78); ctx.rotate(look || 0);
  piece(ctx, smooth([-14, 14, -10, -24, 8, -36, 20, 4], true), c, { w: 3.4, edge: 0 }, k);
  line(ctx, [2, -44, -6, -62, -16, -66], '#4A3A34', 5); line(ctx, [10, -44, 6, -64, -4, -72], '#4A3A34', 5);
  piece(ctx, smooth([-8, -46, 12, -50, 40, -30, 38, -20, 10, -22], true), c, { w: 3.4, edge: 0 }, k);
  piece(ctx, smooth([-4, -42, -24, -36, -26, -28, -4, -32], true), d, { w: 2.6, edge: 0 }, k);
  ctx.fillStyle = '#1B1214'; ctx.beginPath(); ctx.arc(14, -37, 3, 0, 7); ctx.fill(); st(ctx, [32, -20, 30, -8, 26, -4], d, 3, 5, 3); ctx.restore();
}
export function bird(ctx, c, k, flap) {
  piece(ctx, smooth([-46, 6, -20, -16, 8, -26, 26, -20, 30, -6, 12, 10, -14, 12], true), c, { w: 3, edge: DYE.kora, len: 6 }, k);
  ctx.fillStyle = DYE.lal; ctx.beginPath(); ctx.moveTo(27, -18); ctx.quadraticCurveTo(44, -14, 36, -2); ctx.quadraticCurveTo(30, -4, 27, -8); ctx.fill();
  ctx.fillStyle = '#1B1214'; ctx.beginPath(); ctx.arc(18, -15, 2.6, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(2, -10); ctx.rotate(flap || 0); piece(ctx, smooth([6, 0, -8, -10, -44, -6, -30, 6, -6, 8], true), mix(c, '#112211', .3), { w: 3, edge: 0 }, k); ctx.restore();
}
export function hut(ctx, w, c, roof, k, door) {
  var h = w * .56;
  piece(ctx, box(-w * .42, -h, w * .84, h, 6), c, { w: 5, print: 'none' }, k);
  // painted border at the foot of the wall
  ctx.save(); ctx.beginPath(); ctx.rect(-w * .42, -h, w * .84, h); ctx.clip();
  var z = [], i; for (i = 0; i <= 12; i++) z.push(-w * .4 + w * .8 * i / 12, -h * (i % 2 ? .1 : .24)); st(ctx, z, DYE.kora, 4, 9, 4);
  ctx.restore();
  piece(ctx, box(-w * .09, -h * .7, w * .2, h * .7, 14), door || DYE.neel, { w: 4, print: 'stripe', size: 22 }, k);
  piece(ctx, oval(w * .26, -h * .58, w * .06, w * .06), DYE.kajal, { w: 3, edge: DYE.haldi, len: 5 }, k);
  var rf = smooth([-w * .54, -h * .9, -w * .36, -h * 1.28, -w * .1, -h * 1.62, w * .1, -h * 1.62, w * .36, -h * 1.28, w * .54, -h * .9, 0, -h * .84], true);
  piece(ctx, rf, roof, { w: 5, edge: 0 }, k);
  thread(ctx, rows(rf, -1.15, 13, 15, 8, rng(4)), mix(roof, '#ffffff', .34), 3.4);
}
export function tree(ctx, h, c, k, fruit, seed) {
  var r = rng(seed || 3), i;
  piece(ctx, smooth([-h * .05, 0, -h * .03, -h * .3, -h * .1, -h * .52, 0, -h * .46, h * .1, -h * .54, h * .035, -h * .3, h * .06, 0], true), DYE.mitti, { w: 4, edge: DYE.gehu, len: 9 }, k);
  [[-.2, -.56, .2], [.2, -.58, .2], [0, -.5, .2], [-.1, -.78, .19], [.12, -.8, .18]].forEach(function (b, j) {
    var p = [], n = 11, q; for (q = 0; q < n; q++) { var a = q / n * 6.283, R = h * b[2] * (q % 2 ? 1.05 : .9); p.push(h * b[0] + Math.cos(a) * R, h * b[1] + Math.sin(a) * R * .86); }
    piece(ctx, smooth(p, true, 5), j % 2 ? c : mix(c, '#ffffff', .1), { w: 4, print: 'leaf', size: h * .1, ink: .5, printColor: mix(c, '#ffffff', .36) }, k);
  });
  if (fruit) for (i = 0; i < 9; i++) { var X = r.span(-.3, .3) * h, Y = -h * r.span(.45, .92); if (Math.abs(X) < h * .3) piece(ctx, oval(X, Y, h * .028, h * .034, 14), fruit, { w: 2.6, edge: 0 }, k); }
}
export function sun(ctx, r, k) {
  piece(ctx, oval(0, 0, r, r), DYE.haldi, { w: 4.5, edge: DYE.lal }, k);
  var s = []; for (var i = 0; i < 20; i++) { var a = i / 20 * 6.283, m = i % 2 ? 1.62 : 1.4; s.push(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18, Math.cos(a) * r * m, Math.sin(a) * r * m); }
  thread(ctx, s, DYE.haldi, r * .1);
  thread(ctx, run(oval(0, 0, r * .55), r * .16, r * .12, rng(2), true), DYE.lal, r * .07);
}
export function sack(ctx, w, k, c) {
  piece(ctx, smooth([-w * .36, 0, -w * .5, -w * .34, -w * .36, -w * .78, -w * .16, -w * .86, w * .16, -w * .86, w * .36, -w * .78, w * .5, -w * .34, w * .36, 0], true), c || '#C9A671', { w: Math.min(5, w * .05), print: 'stripe', size: w * .16, ink: .16 }, k);
  piece(ctx, smooth([-w * .12, -w * .84, -w * .24, -w * 1.04, 0, -w * .98, w * .24, -w * 1.04, w * .12, -w * .84], true), c || '#C9A671', { w: Math.min(4, w * .04), edge: 0 }, k);
  st(ctx, [-w * .15, -w * .85, w * .15, -w * .85], DYE.lal, Math.max(3, w * .05), w * .08, w * .02);
}
export function pot(ctx, w, k, c) {
  piece(ctx, smooth([-w * .2, 0, -w * .48, -w * .26, -w * .44, -w * .58, -w * .2, -w * .76, w * .2, -w * .76, w * .44, -w * .58, w * .48, -w * .26, w * .2, 0], true), c || '#B4532F', { w: w * .05 }, k);
  piece(ctx, box(-w * .27, -w * .88, w * .54, w * .14, w * .06), mix(c || '#B4532F', '#ffffff', .12), { w: w * .04, edge: 0 }, k);
}
export function seed(ctx, r, c, k) {
  piece(ctx, smooth([0, -r * 1.25, r * .82, -r * .1, r * .6, r * .8, 0, r, -r * .6, r * .8, -r * .82, -r * .1], true), c || DYE.kora, { w: r * .16, edge: 0 }, k);
  st(ctx, [0, -r * .6, r * .08, r * .5], mix(c || DYE.kora, '#5A3A20', .55), r * .14, r * .3, r * .2);
}
export function sprout(ctx, h, grow, c, grain) { // grow 0..1
  if (grow <= 0) return;
  var H = h * grow, g = c || DYE.tota, i;
  line(ctx, [0, 0, h * .03 * Math.sin(grow * 3), -H * .6, 0, -H], g, h * .05);
  for (i = 0; i < 3; i++) { var y = -H * (.26 + i * .22), s = h * .24 * Math.min(1, Math.max(0, grow * 3 - i * .7)); if (s > 1) for (var q = -1; q < 2; q += 2) { ctx.save(); ctx.translate(0, y); ctx.scale(q, 1); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * .5, -s * .75, s, -s * .4); ctx.quadraticCurveTo(s * .55, 0, 0, 0); ctx.fillStyle = q > 0 ? g : mix(g, '#113311', .2); ctx.fill(); ctx.restore(); } }
  if (grow > .8 && grain) { var a = (grow - .8) * 5; for (i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse ? ctx.ellipse((i % 2 ? 1 : -1) * h * .05, -H - h * .05 * i + h * .06, h * .045 * a, h * .07 * a, (i % 2 ? .5 : -.5), 0, 7) : ctx.arc((i % 2 ? 1 : -1) * h * .05, -H - h * .05 * i + h * .06, h * .05 * a, 0, 7); ctx.fillStyle = grain; ctx.fill(); } }
}
export function roti(ctx, r, k) {
  piece(ctx, oval(0, 0, r, r * .99), '#E4C08A', { w: r * .05, edge: 0 }, k);
  var g = rng(6); for (var i = 0; i < 16; i++) { var a = g() * 6.28, d = Math.sqrt(g()) * r * .82; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, r * g.span(.03, .08), 0, 7); ctx.fillStyle = 'rgba(110,60,25,' + g.span(.18, .42) + ')'; ctx.fill(); }
}
export function coin(ctx, r, c) { // a brass button
  c = c || '#D9A227';
  ctx.beginPath(); ctx.arc(r * .08, r * .2, r, 0, 7); ctx.fillStyle = 'rgba(24,8,12,.32)'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = mix(c, '#3A2408', .25); ctx.fill();
  ctx.beginPath(); ctx.arc(-r * .04, -r * .07, r * .9, 0, 7); ctx.fillStyle = c; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r * .62, 0, 7); ctx.strokeStyle = mix(c, '#3A2408', .3); ctx.lineWidth = r * .1; ctx.stroke();
  ctx.fillStyle = mix(c, '#2A1808', .62); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0] * r * .2, p[1] * r * .2, r * .1, 0, 7); ctx.fill(); });
  ctx.beginPath(); ctx.arc(0, 0, r * .8, 3.6, 4.7); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = r * .1; ctx.stroke();
}
export function needle(ctx, L) { // tip at 0,0 pointing left-down along -x
  ctx.save(); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(L * .02, L * .05); ctx.lineTo(L, L * .05); ctx.strokeStyle = 'rgba(24,8,12,.3)'; ctx.lineWidth = L * .05; ctx.stroke();
  var g = ctx.createLinearGradient(0, -L * .03, 0, L * .03); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.5, '#C9CCD6'); g.addColorStop(1, '#7E828F');
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * .3, -L * .028, L * .95, -L * .03); ctx.quadraticCurveTo(L * 1.03, 0, L * .95, L * .03); ctx.quadraticCurveTo(L * .3, L * .028, 0, 0); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.moveTo(L * .84, 0); ctx.lineTo(L * .94, 0); ctx.strokeStyle = '#4A4C58'; ctx.lineWidth = L * .016; ctx.stroke(); ctx.restore();
}
export { line, st };
