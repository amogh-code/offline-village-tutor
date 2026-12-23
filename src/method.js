// The right way, in a few short lines, cut into easy pieces.
import { frac } from './jobs.js';
function parts(v) { var s = String(v), o = [], i; for (i = 0; i < s.length; i++) if (s[i] !== '0') o.push(+s[i] * Math.pow(10, s.length - 1 - i)); return o; }
var DO = {
  add: function (a, b) { var o = [], at = Math.max(a, b), p = parts(Math.min(a, b)); if (!p.length) return [[a + ' + ' + b, a + b]]; p.forEach(function (q) { o.push([at + ' + ' + q, at + q]); at += q; }); return o; },
  // counting up from the small number, as on a rope or a shop counter
  sub: function (a, b) {
    var o = [], at = b, hop = [], place = 1, need;
    if (a <= 20 || a - b < 10) return [[a + ' − ' + b, a - b]];
    while (at < a) { place *= 10; need = (place - at % place) % place; if (at + need > a || place > a) break; if (need) { o.push([at + ' + ' + need, at + need]); hop.push(need); at += need; } }
    if (at < a) { o.push([at + ' + ' + (a - at), a]); hop.push(a - at); }
    if (hop.length < 2) return [[a + ' − ' + b, a - b]]; o.push([hop.join(' + '), a - b]); return o;
  },
  mul: function (a, b) {
    var o = [], sum = [], big = Math.max(a, b), small = Math.min(a, b), t = 0;
    if (big < 11) return [[a + ' × ' + b, a * b]];
    if (small < 10) { parts(big).forEach(function (q) { o.push([small + ' × ' + q, small * q]); sum.push(small * q); }); }
    else parts(small).forEach(function (q) { o.push([big + ' × ' + q, big * q]); sum.push(big * q); });
    if (sum.length > 1) o.push([sum.join(' + '), a * b]); return o;
  },
  // take away big easy shares until nothing is left
  div: function (a, b) {
    var o = [], left = a, got = [], q = a / b; if (q < 11) return [[a + ' ÷ ' + b, q]];
    parts(q).forEach(function (s) { o.push([s * b + ' ÷ ' + b, s]); got.push(s); }); if (got.length > 1) o.push([got.join(' + '), q]); return o;
  }
};
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
export function method(job) { // a list of [sum, answer]
  var n = job.n, o = [], got = [];
  if (job.frac) { var d = n.b * n.d / gcd(n.b, n.d), x = n.a * d / n.b, y = n.c * d / n.d; o.push([n.a + '/' + n.b + ' = ' + x + '/' + d + ',  ' + n.c + '/' + n.d, y + '/' + d], [x + '/' + d + ' + ' + y + '/' + d, (x + y) + '/' + d]); if (frac(x + y, d) !== (x + y) + '/' + d) o.push([(x + y) + '/' + d, frac(x + y, d)]); return o; }
  if (job.sign) return [['−' + n.a + ' + ' + n.b, String(job.answer).replace('-', '−')]];
  var brief = job.plan.length > 2, SIGN = { add: ' + ', sub: ' − ', mul: ' × ', div: ' ÷ ' }, REAL = { add: function (a, b) { return a + b; }, sub: function (a, b) { return a - b; }, mul: function (a, b) { return a * b; }, div: function (a, b) { return a / b; } };
  job.plan.forEach(function (s) {
    var v = [1, 2].map(function (i) { return typeof s[i] === 'string' ? got[+s[i].slice(1)] : s[i]; }), l = brief ? [[v[0] + SIGN[s[0]] + v[1], REAL[s[0]](v[0], v[1])]] : DO[s[0]](v[0], v[1]); o = o.concat(l); got.push(l[l.length - 1][1]);
  });
  return o;
}
