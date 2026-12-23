// Cloth, thread and patches. Everything on the quilt is drawn by the few
// functions in this file: a weave, a block print, a running stitch, a cut piece.
import { rng } from './rng.js';

export var DYE = {
  haldi: '#F2B71F',  // turmeric
  neel: '#22336B',   // indigo
  lal: '#A4243D',    // madder
  kajal: '#262124',  // iron black
  kora: '#F4EDDC',   // unbleached cotton
  patta: '#2F6B45',  // leaf
  rani: '#DB1F78',   // the learner's own thread
  aasman: '#A9C1EA', // pale indigo, for water
  mitti: '#6E4630',  // soil
  gehu: '#DDB67A',   // wheat
  tota: '#7FB069'    // parrot green
};

function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
export function mix(a, b, t) {
  var x = hex(a), y = hex(b), o = '#';
  for (var i = 0; i < 3; i++) { var v = Math.round(x[i] + (y[i] - x[i]) * t).toString(16); o += v.length < 2 ? '0' + v : v; }
  return o;
}
export function light(c) { var h = hex(c); return (h[0] * 299 + h[1] * 587 + h[2] * 114) / 1000 > 150; }

export function canvas(w, h) {
  var c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
}

// ---- weave: one grey tile laid over any colour ----
var weaveTile = null;
export function weave() {
  if (weaveTile) return weaveTile;
  var n = 120, c = canvas(n, n), x = c.getContext('2d'), im = x.createImageData(n, n), r = rng(7), col = [], row = [], i, j;
  for (i = 0; i < n; i++) { col.push(r() * r() * (r() < .5 ? -1 : 1)); row.push(r() * r() * (r() < .5 ? -1 : 1)); }
  for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
    var warp = ((i >> 1) + (j >> 1)) % 2, edge = (i % 2 === 0 && j % 2 === 0) ? -.5 : 0;
    var v = (warp ? .42 : -.42) + edge + col[i - i % 2] * 1.5 + row[j - j % 2] * 1.5 + (r() - .5) * .5, k = (j * n + i) * 4;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = v > 0 ? 255 : 0;
    im.data[k + 3] = Math.min(255, Math.abs(v) * 23);
  }
  x.putImageData(im, 0, 0);
  weaveTile = c;
  return c;
}

// ---- block prints ----
var prints = {};
function printTile(kind, color, s) {
  var key = kind + color + s;
  if (prints[key]) return prints[key];
  var n = Math.max(6, Math.round(s)), c = canvas(n, n), x = c.getContext('2d');
  x.fillStyle = x.strokeStyle = color; x.lineWidth = n * .09; x.lineCap = 'round';
  function dot(a, b, q) { x.beginPath(); x.arc(a * n, b * n, q * n, 0, 7); x.fill(); }
  if (kind === 'dots') { dot(.25, .25, .1); dot(.75, .75, .1); }
  else if (kind === 'buti') {
    [[.28, .3], [.78, .8]].forEach(function (p) {
      for (var a = 0; a < 5; a++) dot(p[0] + Math.cos(a * 1.257 - 1.57) * .1, p[1] + Math.sin(a * 1.257 - 1.57) * .1, .055);
      dot(p[0], p[1], .03);
    });
  } else if (kind === 'stripe') { x.fillRect(0, 0, n * .22, n); x.fillRect(n * .42, 0, n * .06, n); }
  else if (kind === 'check') { x.globalAlpha = .5; x.fillRect(0, 0, n * .5, n); x.fillRect(0, 0, n, n * .5); }
  else if (kind === 'zig') { x.beginPath(); x.moveTo(0, n * .7); x.lineTo(n * .5, n * .3); x.lineTo(n, n * .7); x.stroke(); }
  else if (kind === 'leaf') {
    [[.3, .3, .7], [.8, .8, -.7]].forEach(function (p) {
      x.save(); x.translate(p[0] * n, p[1] * n); x.rotate(p[2]); x.beginPath();
      x.moveTo(0, -.16 * n); x.quadraticCurveTo(.13 * n, 0, 0, .16 * n); x.quadraticCurveTo(-.13 * n, 0, 0, -.16 * n); x.fill(); x.restore();
    });
  } else if (kind === 'bandh') { // tie-dye rings
    x.lineWidth = n * .05; [[.25, .25], [.75, .75]].forEach(function (p) { x.beginPath(); x.arc(p[0] * n, p[1] * n, .11 * n, 0, 7); x.stroke(); dot(p[0], p[1], .03); });
  }
  prints[key] = c;
  return c;
}

function trace(ctx, pts, closed) {
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
  for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  if (closed !== false) ctx.closePath();
}

// Fill the current clip or path with cloth of one colour. `k` is device px per unit.
export function clothFill(ctx, color, o, k) {
  o = o || {}; k = k || 1;
  ctx.fillStyle = color; ctx.fill();
  if (o.print) {
    ctx.save(); ctx.clip(); ctx.scale(1 / k, 1 / k);
    if (o.turn) ctx.rotate(o.turn);
    ctx.globalAlpha = o.ink || .55;
    ctx.fillStyle = ctx.createPattern(printTile(o.print, o.printColor || (light(color) ? mix(color, DYE.lal, .7) : mix(color, DYE.kora, .75)), (o.size || 34) * k), 'repeat');
    ctx.fillRect(-4000, -4000, 8000, 8000); ctx.restore();
  }
  ctx.save(); ctx.clip(); ctx.scale(1 / k, 1 / k); ctx.fillStyle = ctx.createPattern(weave(), 'repeat'); ctx.fillRect(-4000, -4000, 8000, 8000); ctx.restore();
}

// ---- thread ----
// segs: flat list x1,y1,x2,y2...
export function thread(ctx, segs, color, w, from, to) {
  var i, a = (from || 0) * 4, b = to == null ? segs.length : Math.min(segs.length, to * 4);
  if (b <= a) return;
  ctx.lineCap = 'round';
  ctx.beginPath(); for (i = a; i < b; i += 4) { ctx.moveTo(segs[i] + w * .12, segs[i + 1] + w * .42); ctx.lineTo(segs[i + 2] + w * .12, segs[i + 3] + w * .42); }
  ctx.strokeStyle = 'rgba(20,8,10,.34)'; ctx.lineWidth = w * 1.12; ctx.stroke();
  ctx.beginPath(); for (i = a; i < b; i += 4) { ctx.moveTo(segs[i], segs[i + 1]); ctx.lineTo(segs[i + 2], segs[i + 3]); }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
  ctx.beginPath(); for (i = a; i < b; i += 4) {
    var dx = (segs[i + 2] - segs[i]) * .18, dy = (segs[i + 3] - segs[i + 1]) * .18;
    ctx.moveTo(segs[i] + dx - w * .06, segs[i + 1] + dy - w * .2); ctx.lineTo(segs[i + 2] - dx - w * .06, segs[i + 3] - dy - w * .2);
  }
  ctx.strokeStyle = 'rgba(255,255,255,.38)'; ctx.lineWidth = w * .26; ctx.stroke();
}

// Running stitch along a line of points.
export function run(pts, len, gap, r, closed) {
  var out = [], i, p = pts.slice(), pos = 0, draw = true, left = len, x, y;
  r = r || function () { return .5; };
  if (closed) p.push(p[0], p[1]);
  x = p[0]; y = p[1]; var sx = x, sy = y;
  for (i = 2; i < p.length; i += 2) {
    var nx = p[i], ny = p[i + 1], d = Math.sqrt((nx - x) * (nx - x) + (ny - y) * (ny - y));
    while (d > 0) {
      if (d < left) { left -= d; x = nx; y = ny; d = 0; }
      else {
        var t = left / d; x += (nx - x) * t; y += (ny - y) * t; d -= left;
        if (draw) { var j = len * .05; out.push(sx + (r() - .5) * j, sy + (r() - .5) * j, x + (r() - .5) * j, y + (r() - .5) * j); left = gap * (.85 + r() * .3); }
        else { sx = x; sy = y; left = len * (.88 + r() * .24); }
        draw = !draw;
      }
    }
  }
  return out;
}

// Rows of running stitch that fill a shape.
export function rows(pts, angle, space, len, gap, r) {
  var ca = Math.cos(-angle), sa = Math.sin(-angle), q = [], i, lo = 1e9, hi = -1e9, out = [];
  r = r || function () { return .5; };
  for (i = 0; i < pts.length; i += 2) { var X = pts[i] * ca - pts[i + 1] * sa, Y = pts[i] * sa + pts[i + 1] * ca; q.push(X, Y); lo = Math.min(lo, Y); hi = Math.max(hi, Y); }
  var n = 0;
  for (var y = lo + space * .6; y < hi; y += space, n++) {
    var xs = [];
    for (i = 0; i < q.length; i += 2) {
      var j = (i + 2) % q.length, y1 = q[i + 1], y2 = q[j + 1];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(q[i] + (y - y1) / (y2 - y1) * (q[j] - q[i]));
    }
    xs.sort(function (a, b) { return a - b; });
    for (i = 0; i + 1 < xs.length; i += 2) {
      var x = xs[i] + (n % 2 ? gap * .4 : gap * .4 + len * .5) - len;
      for (; x < xs[i + 1]; x += len + gap) {
        var a = Math.max(x + (r() - .5) * gap * .5, xs[i] + 1), b = Math.min(x + len, xs[i + 1] - 1);
        if (b - a > len * .25) out.push(a * ca + y * sa, -a * sa + y * ca, b * ca + y * sa, -b * sa + y * ca);
      }
    }
  }
  return out;
}

// ---- shapes as point lists ----
export function smooth(p, closed, step) {
  var out = [], n = p.length / 2, s = step || 8, i, k;
  for (i = 0; i < (closed === false ? n - 1 : n); i++) {
    var g = function (j) { j = closed === false ? Math.max(0, Math.min(n - 1, j)) : (j + n) % n; return [p[j * 2], p[j * 2 + 1]]; };
    var a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    for (k = 0; k < s; k++) {
      var t = k / s, t2 = t * t, t3 = t2 * t;
      out.push(.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3),
        .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3));
    }
  }
  if (closed === false) out.push(p[p.length - 2], p[p.length - 1]);
  return out;
}
export function oval(x, y, rx, ry, n) { var o = []; n = n || 36; for (var i = 0; i < n; i++) o.push(x + Math.cos(i / n * 6.2832) * rx, y + Math.sin(i / n * 6.2832) * (ry || rx)); return o; }
export function box(x, y, w, h, r) {
  r = Math.min(r || 0, w / 2, h / 2); if (!r) return dense([x, y, x + w, y, x + w, y + h, x, y + h]);
  var o = [], c = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
  c.forEach(function (q) { for (var i = 0; i <= 5; i++) o.push(q[0] + Math.cos(q[2] + i * .314) * r, q[1] + Math.sin(q[2] + i * .314) * r); });
  return dense(o);
}
export function dense(p, d) {
  var o = [], n = p.length; d = d || 14;
  for (var i = 0; i < n; i += 2) {
    var a = p[i], b = p[i + 1], c = p[(i + 2) % n], e = p[(i + 3) % n], m = Math.max(1, Math.round(Math.sqrt((c - a) * (c - a) + (e - b) * (e - b)) / d));
    for (var k = 0; k < m; k++) o.push(a + (c - a) * k / m, b + (e - b) * k / m);
  }
  return o;
}
export function moved(p, x, y, s, turn) {
  var o = [], c = Math.cos(turn || 0) * (s || 1), z = Math.sin(turn || 0) * (s || 1);
  for (var i = 0; i < p.length; i += 2) o.push(x + p[i] * c - p[i + 1] * z, y + p[i] * z + p[i + 1] * c);
  return o;
}
function inset(p, d) {
  var o = [], n = p.length, area = 0, i;
  for (i = 0; i < n; i += 2) area += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
  var s = area > 0 ? 1 : -1;
  for (i = 0; i < n; i += 2) {
    var ax = p[(i - 2 + n) % n], ay = p[(i - 1 + n) % n], bx = p[(i + 2) % n], by = p[(i + 3) % n], dx = bx - ax, dy = by - ay, l = Math.sqrt(dx * dx + dy * dy) || 1;
    o.push(p[i] - dy / l * d * s, p[i + 1] + dx / l * d * s);
  }
  return o;
}

// A cut piece of cloth sewn on: soft shadow, cloth, turned edge, running stitch.
export function piece(ctx, pts, color, o, k) {
  o = o || {}; k = k || 1;
  var w = o.w || 5, r = rng(o.seed || Math.round(Math.abs(pts[0] * 13 + pts[1] * 7)) + 3);
  if (o.shadow !== 0) {
    trace(ctx, moved(pts, w * .35, w * (o.lift || 1.05))); ctx.fillStyle = 'rgba(24,8,12,.30)'; ctx.fill();
    ctx.strokeStyle = 'rgba(24,8,12,.13)'; ctx.lineWidth = w * 1.3; ctx.lineJoin = 'round'; ctx.stroke();
  }
  trace(ctx, pts); clothFill(ctx, color, o, k);
  ctx.save(); trace(ctx, pts); ctx.clip(); ctx.lineJoin = 'round';
  trace(ctx, moved(pts, -w * .1, -w * .35)); ctx.strokeStyle = 'rgba(20,6,10,.26)'; ctx.lineWidth = w * .9; ctx.stroke();
  trace(ctx, moved(pts, w * .25, w * .55)); ctx.strokeStyle = 'rgba(255,255,255,.20)'; ctx.lineWidth = w * .5; ctx.stroke();
  ctx.restore();
  if (o.edge !== null && o.edge !== 0) thread(ctx, run(inset(pts, o.in || w * 1.5), o.len || w * 2.3, o.gap || w * 1.5, r, true), o.edge || (light(color) ? DYE.neel : DYE.kora), w * .62);
}

// The ground of one patch, with tone-on-tone rows of quilting.
export function ground(ctx, size, color, o, k) {
  o = o || {}; k = k || 1;
  var r = rng(o.seed || 11), y, seg = [];
  ctx.beginPath(); ctx.rect(0, 0, size, size); clothFill(ctx, color, { print: o.print, printColor: o.printColor, size: o.size || 56, ink: o.ink || .22 }, k);
  var gap = o.row || 40;
  for (y = gap * .7; y < size; y += gap) {
    var line = []; for (var x = -10; x <= size + 10; x += 50) line.push(x, y + Math.sin(x * .011 + y) * 3.2 + (r() - .5) * 2);
    ctx.beginPath(); ctx.moveTo(line[0], line[1] + 5); for (var i = 2; i < line.length; i += 2) ctx.lineTo(line[i], line[i + 1] + 5);
    ctx.strokeStyle = 'rgba(0,0,0,.055)'; ctx.lineWidth = 9; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(line[0], line[1] - 6); for (i = 2; i < line.length; i += 2) ctx.lineTo(line[i], line[i + 1] - 6);
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 8; ctx.stroke();
    seg = seg.concat(run(line, 13, 11, r));
  }
  thread(ctx, seg, o.thread || (light(color) ? mix(color, '#ffffff', .35) : mix(color, '#ffffff', .16)), 3);
}

// Seam shading and border stitches around a patch.
export function seam(ctx, size, color, k) {
  var d = 34, g, i, e = [[0, 0, 0, d], [size, 0, size - d, 0], [0, size, 0, size - d], [0, 0, d, 0]];
  for (i = 0; i < 4; i++) {
    g = ctx.createLinearGradient(e[i][0], e[i][1], e[i][2], e[i][3]);
    g.addColorStop(0, 'rgba(15,4,8,.42)'); g.addColorStop(.35, 'rgba(15,4,8,.10)'); g.addColorStop(1, 'rgba(15,4,8,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  }
  thread(ctx, run(box(24, 24, size - 48, size - 48, 10), 20, 13, rng(5), true), color, 6);
}

// Letters cut from cloth and whip-stitched down. Works for any script the font has.
export function letters(ctx, text, x, y, px, font, color, o, k) {
  o = o || {}; k = k || 1;
  var pad = px * .3, m = canvas(4, 4).getContext('2d'); m.font = px + 'px ' + font;
  var tw = m.measureText(text).width, W = tw + pad * 2, H = px * 1.9, c = canvas(W * k, H * k), q = c.getContext('2d');
  q.scale(k, k); q.font = px + 'px ' + font; q.textBaseline = 'alphabetic'; q.lineJoin = 'round';
  q.fillStyle = color; q.fillText(text, pad, px * 1.25);
  q.globalCompositeOperation = 'source-atop';
  if (o.print) { q.save(); q.scale(1 / k, 1 / k); q.globalAlpha = o.ink || .5; q.fillStyle = q.createPattern(printTile(o.print, o.printColor || mix(color, DYE.kora, .7), px * .2 * k), 'repeat'); q.fillRect(0, 0, W * k, H * k); q.restore(); }
  q.save(); q.scale(1 / k, 1 / k); q.fillStyle = q.createPattern(weave(), 'repeat'); q.fillRect(0, 0, W * k, H * k); q.restore();
  q.strokeStyle = 'rgba(20,6,10,.30)'; q.lineWidth = px * .025; q.strokeText(text, pad, px * 1.245);
  // a running stitch just inside the edge
  if (q.setLineDash && px * k > 110) { q.setLineDash([px * .055, px * .05]); q.lineWidth = Math.max(px * .046, 3 / k); q.lineCap = 'butt'; q.strokeStyle = o.edge || mix(color, light(color) ? DYE.mitti : '#ffffff', .5); q.strokeText(text, pad, px * 1.25); }
  q.globalCompositeOperation = 'source-over';
  var ox = o.align === 'center' ? -tw / 2 : o.align === 'right' ? -tw : 0;
  ctx.save(); ctx.fillStyle = 'rgba(24,8,12,.30)'; ctx.font = px + 'px ' + font; ctx.textBaseline = 'alphabetic'; ctx.fillText(text, x + ox + px * .02, y + px * .045); ctx.restore();
  ctx.drawImage(c, x + ox - pad, y - px * 1.25, W, H);
  return tw;
}
