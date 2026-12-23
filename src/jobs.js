// The twelve jobs of the village year. Each job makes a sum at one of four sizes,
// a plan that solves it, and the wrong ideas people really bring to it.
import { solve, readMistake } from './wrong.js';
import { rainOf, FIRST, LAST } from './rain.js';

export var MONTHS = [5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4]; // the farm year opens in June
export var JOBS = ['sow', 'rain', 'fence', 'well', 'share', 'bazaar', 'roti', 'loan', 'tree', 'scale', 'level', 'dance'];

function idea(id, v, w) { return { id: id, v: v, w: w || 60 }; }
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
export function frac(n, d) { var g = gcd(n, d) || 1; return (n / g) + '/' + (d / g); }

var MAKE = {
  sow: function (z, r) {
    var a = [[3, 4], [6, 9], [4, 8], [12, 24]][z], b = [[3, 5], [4, 9], [12, 18], [13, 28]][z];
    var x = r.int(a[0], a[1]), y = r.int(b[0], b[1]); if (z > 1 && y % 10 === 0) y++; if (z > 2 && x % 10 === 0) x++;
    return { n: { r: x, c: y }, plan: [['mul', x, y]] };
  },
  // Real rain, never adjusted: only rounded to the unit. The second go uses the next months.
  rain: function (z, r, y) {
    var u = y.rain, from = y.turn ? 7 : 5, unit = z === 0 ? 'finger' : z === 1 ? 'cm' : 'mm', per = { finger: 20, cm: 10, mm: 1 };
    if (Math.max(u[from], u[from + 1]) > 240 && z === 0) unit = 'cm';
    if (Math.min(u[from], u[from + 1]) < 15) unit = 'mm';
    var at = function (m) { return Math.round(u[m] / per[unit]); }, n = { a: at(from), b: at(from + 1), m1: from, m2: from + 1 };
    if (z < 3) return { n: n, unit: unit, real: 1, plan: [['add', n.a, n.b]] };
    from = y.turn ? 6 : 5; n = { a: at(from), b: at(from + 1), c: at(from + 2), m1: from, m2: from + 1, m3: from + 2 };
    return { n: n, unit: unit, real: 1, plan: [['add', n.a, n.b], ['add', '#0', n.c]], ideas: [idea('part', n.a + n.b), idea('part', n.b + n.c)] };
  },
  fence: function (z, r) {
    var a = [[3, 6], [8, 19], [36, 88], [112, 188]][z], b = [[2, 5], [4, 9], [17, 49], [56, 98]][z], l = r.int(a[0], a[1]), w = r.int(b[0], b[1]);
    if (w >= l) w = l - 1;
    return { n: { l: l, w: w }, plan: [['add', l, w], ['mul', '#0', 2]], ideas: [idea('area', l * w, 90), idea('two-sides', l + w, 90), idea('three-sides', 2 * l + w), idea('three-sides', 2 * w + l), idea('two-sides', 2 * l), idea('two-sides', 2 * w)] };
  },
  well: function (z, r) {
    var a, b;
    if (z === 0) { a = r.int(12, 19); b = r.int(2, a % 10); return { n: { a: a, b: b }, plan: [['sub', a, b]] }; }
    if (z === 1) { a = r.int(4, 9) * 10 + r.int(1, 5); b = r.int(1, Math.floor(a / 10) - 2) * 10 + r.int(a % 10 + 1, 9); return { n: { a: a, b: b }, plan: [['sub', a, b]] }; }
    if (z === 2) { a = r.int(3, 8) * 100 + r.int(1, 6); b = r.int(1, Math.floor(a / 100) - 1) * 100 + r.int(2, 8) * 10 + r.int(a % 10 + 1, 9); return { n: { a: a, b: b }, plan: [['sub', a, b]] }; }
    a = r.int(11, 19); b = r.int(4, a - 2); // the water stands at -a and rises b
    return { n: { a: a, b: b }, minus: 1, plan: [['sub', a, b]], sign: -1, ideas: [idea('sign-lost', a - b, 90), idea('sign-both', -(a + b), 80), idea('sign-lost', a + b)] };
  },
  share: function (z, r, y) {
    var q, h, t;
    if (z === 0) { h = r.int(2, 4); q = r.int(3, 6); }
    else if (z === 1) { h = r.int(4, 7); q = r.int(12, 18); }
    else { // the harvest, in 50 kg sacks, or in 10 kg baskets after a poor year
      h = z === 2 ? r.int(4, 8) : r.int(12, 18); t = y.grain || 700; var lo = z === 2 ? 52 : 34, hi = z === 2 ? 128 : 96;
      if (t / h < lo) { t *= 5; y.unit = 'baskets'; } else y.unit = 'sacks';
      q = Math.max(lo, Math.min(hi, Math.round(t / h)));
    }
    return { n: { a: q * h, b: h }, plan: [['div', q * h, h]], unit: z > 1 ? y.unit : 'sacks' };
  },
  bazaar: function (z, r) {
    var k = z === 0 ? 1 : z === 1 ? 2 : z === 2 ? r.pick([3, 4, 5]) : r.pick([6, 12, 15]), p = z === 0 ? r.int(6, 9) : z === 1 ? r.int(7, 9) : z === 2 ? r.int(8, 16) : r.int(24, 38), m = z === 0 ? r.int(3, 5) : z === 1 ? r.pick([5, 6, 7]) : z === 2 ? r.pick([6, 7, 8, 9]) : r.pick([7, 8, 11]);
    return { n: { k: k, p: k * p, m: m }, plan: k > 1 ? [['div', k * p, k], ['mul', '#0', m]] : [['mul', p, m]], ideas: k > 1 ? [idea('same-gap', k * p + (m - k), 95), idea('one-only', p, 60), idea('whole-price', k * p * m, 70)] : [idea('same-gap', p + m - 1)] };
  },
  roti: function (z, r) {
    if (z < 2) {
      var d = z ? r.pick([4, 5, 3]) : 2, t = z ? r.int(2, d - 1) : 1, n = d * r.int(z ? 4 : 3, z ? 7 : 6);
      return { n: { t: t, d: d, n: n }, plan: t > 1 ? [['div', n, d], ['mul', '#0', t]] : [['div', n, d]], ideas: [idea('one-part', n / d, t > 1 ? 90 : 1), idea('by-top', t > 1 ? Math.floor(n / t) : -1), idea('took-part', n - d), idea('took-part', n - n / d * t)] };
    }
    var f = r.pick(z === 2 ? [[1, 2, 1, 4], [1, 4, 1, 2], [1, 3, 1, 6], [1, 2, 1, 6], [1, 2, 3, 8]] : [[1, 2, 1, 3], [2, 3, 1, 4], [1, 4, 1, 3], [2, 5, 1, 2], [1, 3, 1, 5]]);
    var a = f[0], b = f[1], c = f[2], e = f[3];
    return { n: { a: a, b: b, c: c, d: e }, frac: 1, answer: frac(a * e + c * b, b * e), plan: null, ideas: [idea('tops-bottoms', frac(a + c, b + e), 99), idea('tops-only', frac(a + c, Math.max(b, e)), 80), idea('tops-only', frac(a + c, Math.min(b, e)), 50), idea('tops-only', frac(a + c, b * e), 70)] };
  },
  loan: function (z, r) {
    var each = z ? 100 : 10, q = z === 0 ? r.int(3, 9) : z === 1 ? r.int(2, 6) : z === 2 ? r.int(6, 9) : r.pick([12.5, 7.5, 16, 24]), k = z === 0 ? 1 : z === 1 ? 10 : z === 2 ? r.pick([3, 4, 6]) : r.pick([4, 6, 8]), p = q * each;
    return { n: { p: p, k: k, each: each }, plan: k === 1 ? [['div', p, each]] : z === 3 ? [['mul', p, k], ['div', '#0', each]] : [['div', p, each], ['mul', '#0', k]], ideas: [idea('percent-is-rupees', k, 95), idea('gave-total', p + q * k, 70), idea('split-by-rate', Math.floor(p / k), k > 1 ? 80 : 1), idea('one-hundred-only', q, k > 1 ? 40 : 1)] };
  },
  tree: function (z, r) {
    var f = [[1, 2], [2, 3], [4, 5], [4, 6]][z], a = f[0], b = f[1], t = z === 0 ? r.int(3, 6) : z === 1 ? r.int(4, 6) : z === 2 ? r.int(6, 9) : r.pick([2.5, 3.5, 4.5, 5.5]), c = b * t;
    return { n: { a: a, b: b, c: c }, plan: z === 3 ? [['mul', c, a], ['div', '#0', b]] : a > 1 ? [['div', c, b], ['mul', '#0', a]] : [['div', c, b]], ideas: [idea('same-gap', c - b + a, 95), idea('upside-down', Math.floor(c * b / a), 70), idea('shadow-is-height', c, 50)] };
  },
  scale: function (z, r) {
    var x = z === 0 ? r.int(3, 9) : z === 1 ? r.int(4, 9) : z === 2 ? r.int(12, 19) : r.int(6, 14), k = z === 0 ? 1 : z === 1 ? 2 : z === 2 ? r.int(3, 4) : r.int(4, 5), c = z === 0 ? r.int(2, 6) : z === 1 ? r.int(3, 7) : r.int(6, 14), m = z === 3 ? 2 : 0, t = (k - m) * x + c;
    var plan = z === 0 ? [['sub', t, c]] : z === 3 ? [['sub', k, m], ['sub', t, c], ['div', '#1', '#0']] : [['sub', t, c], ['div', '#0', k]];
    return { n: { k: k, c: c, t: t, m: m }, plan: plan, ideas: [idea('added-over', Math.floor((t + c) / (k - m)), 90), idea('forgot-loose', Math.floor(t / (k - m)), 80), idea('not-split', t - c, k > 1 ? 80 : 1), idea('sacks-added', Math.floor((t - c) / (k + m)), m ? 85 : 1)] };
  },
  // Real rain again. It slides back through the years until they share out evenly.
  level: function (z, r, y) {
    var m = y.turn ? 6 : 5, n = z < 2 ? 3 : 5, per = z === 0 ? 20 : z === 3 ? 1 : 10, end, i, v, yr, s;
    for (end = Math.max(y.year, FIRST + n); ; end--) {
      if (end - n < FIRST) end = LAST;
      v = []; yr = []; s = 0;
      for (i = 0; i < n; i++) { var q = rainOf(y.place, end - n + 1 + i); if (!q) break; v.push(Math.round(q[m] / per)); yr.push(end - n + 1 + i); s += v[i]; }
      if (v.length === n && s && s % n === 0 && Math.max.apply(null, v) !== Math.min.apply(null, v)) break;
    }
    var plan = [['add', v[0], v[1]]]; for (i = 2; i < n; i++) plan.push(['add', '#' + (i - 2), v[i]]); plan.push(['div', '#' + (n - 2), n]);
    var o = v.slice().sort(function (a, b) { return a - b; });
    return { n: { v: v, k: n, m: m, years: yr }, unit: z === 3 ? 'mm' : z ? 'cm' : 'finger', real: 1, plan: plan, ideas: [idea('sum-only', s, 95), idea('middle-one', o[n >> 1], 70), idea('ends-only', Math.round((o[0] + o[n - 1]) / 2), 60), idea('biggest', o[n - 1], 50)] };
  },
  dance: function (z, r) {
    var b = z < 2 ? 2 : 3, n = z === 0 ? 3 : z === 1 ? r.int(4, 5) : z === 2 ? r.int(3, 4) : 4, v = Math.pow(b, n), plan = [['mul', b, b]], i;
    for (i = 2; i < n; i++) plan.push(['mul', '#' + (i - 2), b]);
    var all = 0; for (i = 1; i <= n; i++) all += Math.pow(b, i);
    if (z === 3 && r() < .5) { b = 2; n = 5; v = 32; all = 62; }
    if (z === 3) return { n: { b: b, n: n, all: 1 }, plan: b === 2 ? [['add', 2, 4], ['add', '#0', 8], ['add', '#1', 16], ['add', '#2', 32]] : [['add', 3, 9], ['add', '#0', 27], ['add', '#1', 81]], ideas: [idea('last-ring', v, 90), idea('times-not-power', b * n, 80), idea('ring-short', all - v, 60)] };
    return { n: { b: b, n: n }, plan: plan, ideas: [idea('times-not-power', b * n, 95), idea('ring-short', v / b, 70), idea('ring-more', v * b, 60), idea('all-rings', all, 50)] };
  }
};

// year: {place, year, rain:[12], grain}
export function makeJob(name, size, r, year) {
  var j = MAKE[name](size, r, year); j.name = name; j.size = size;
  if (j.answer == null) j.answer = solve(j.plan) * (j.sign || 1);
  j.ideas = (j.ideas || []).filter(function (d) { return d.v !== j.answer && d.v >= (j.sign ? -999 : 0) || typeof d.v === 'string' && d.v !== j.answer; });
  return j;
}
export function value(s) { // '3/4' or 12 to a number
  s = String(s); var i = s.indexOf('/'); return i < 0 ? +s : +s.slice(0, i) / +s.slice(i + 1);
}
export function isRight(job, given) { return Math.abs(value(given) - value(job.answer)) < 1e-9; }

// Which way of working gives exactly this wrong answer? See wrong.js.
export function readJob(job, given) {
  if (!job.frac && !job.sign) return readMistake(job.plan, +given, job.ideas);
  var v = value(given), hit = null;
  job.ideas.forEach(function (d) { if (Math.abs(value(d.v) - v) < 1e-9 && (!hit || d.w > hit.w)) hit = { idea: d.id, w: d.w, x: d }; });
  return hit || (job.sign && v < 0 ? readMistake(job.plan, -v, []) : null);
}
