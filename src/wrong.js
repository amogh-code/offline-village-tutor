// The mistake reader. Every wrong way of working here is a small program.
// Given a sum and a wrong answer, we run them all and see which one lands on
// exactly the number the person wrote. No guessing, no model: just other sums.

function digits(n) { n = String(n); var o = []; for (var i = n.length - 1; i >= 0; i--) o.push(+n.charAt(i)); return o; } // units first
function num(d) { var s = ''; for (var i = d.length - 1; i >= 0; i--) s += d[i] == null ? '' : d[i]; return s === '' ? null : +s; }

// ---------- subtraction ----------
// One worker with rules that can be bent. st = {t: top digits, b: bottom digits, hit: columns borrowed from, n}
function subtract(A, B, rule) {
  var st = { t: digits(A), b: digits(B), hit: [], n: 0, out: [] }, L = st.t.length, i;
  st.L = L; st.top = st.t.slice();
  st.take = rule.borrow || function (j) { // take one from column j, chaining through zeros
    if (j >= L) return; st.hit[j] = 1;
    if (st.t[j] === 0) { st.take(j + 1); st.t[j] = 9; } else st.t[j]--;
  };
  for (i = 0; i < L; i++) {
    if (rule.stop && rule.stop(i, st)) break;
    var t = st.t[i], b = st.b[i], r = rule.col ? rule.col(i, t, b, st) : undefined;
    if (r !== undefined) { st.out[i] = r; continue; }
    if (b == null) { st.out[i] = t; continue; }
    if (t >= b && !(rule.eager && t === b && i < L - 1)) { st.out[i] = t - b; continue; }
    st.n++; st.take(i + 1, st, i); st.out[i] = t + 10 - b;
  }
  if (rule.end) rule.end(st);
  return num(st.out);
}
function dec(st, j) { if (j < st.L) { st.t[j]--; st.hit[j] = 1; } }
// id: [rules, how often VanLehn saw it alone, in combination]
export var SUB = {
  'small-from-big': [{ col: function (i, t, b) { return b == null ? undefined : Math.abs(t - b); } }, 103, 12],
  'stop-at-zero': [{ borrow: function (j, st) { if (st.t[j] !== 0) dec(st, j); } }, 34, 30],
  'across-zero': [{ borrow: function (j, st) { while (j < st.L && st.t[j] === 0) j++; dec(st, j); } }, 13, 29],
  'no-pay-back': [{ borrow: function () {} }, 10, 8],
  'zero-to-nine': [{ borrow: function (j, st) { if (st.t[j] === 0) { st.t[j] = 9; st.hit[j] = 1; } else dec(st, j); } }, 10, 4],
  'zero-take-n-is-n': [{ col: function (i, t, b) { return t === 0 && b != null ? b : undefined; } }, 1, 37],
  'zero-take-n-is-zero': [{ col: function (i, t, b) { return t === 0 && b != null ? 0 : undefined; } }, 0, 10],
  'pay-from-left': [{ borrow: function (j, st) { dec(st, st.L - 1); } }, 6, 0],
  'borrow-once-then-flip': [{ col: function (i, t, b, st) { return b != null && t < b && st.n ? Math.abs(t - b) : undefined; } }, 0, 12],
  'zero-instead': [{ col: function (i, t, b) { return b != null && t < b ? 0 : undefined; } }, 1, 0],
  'zero-to-ten-kept': [{ borrow: function (j, st) { if (j >= st.L) return; if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 10; } else dec(st, j); } }, 3, 4],
  'zero-is-ten': [{ borrow: function (j, st) { if (st.t[j] === 0) st.t[j] = 10; else dec(st, j); } }, 1, 1],
  'pay-only-last': [{ borrow: function (j, st) { if (j === st.L - 1) dec(st, j); } }, 4, 2],
  'skip-equal': [{ borrow: function (j, st) { while (j < st.L - 1 && st.t[j] === st.b[j]) j++; if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); } }, 0, 4],
  'one-borrow-only': [{ borrow: function (j, st) { if (st.n === 1) { if (st.t[j] === 0) { dec(st, j + 1); st.t[j] = 9; } else dec(st, j); } } }, 0, 1],
  'forget-over-blank': [{ borrow: function (j, st) { if (st.b[j] == null) return; if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); } }, 1, 3],
  'stop-when-blank': [{ stop: function (i, st) { return st.b[i] == null; } }, 0, 5],
  'units-only': [{ stop: function (i) { return i > 0; } }, 0, 1],
  'one-off-blank': [{ col: function (i, t, b, st) { return b == null && st.n ? t - (st.hit[i] ? 0 : 1) : undefined; } }, 0, 2],
  'flip-when-borrowed': [{ col: function (i, t, b, st) { return b != null && st.hit[i] ? Math.abs(t - b) : undefined; } }, 0, 7],
  'one-is-nine': [{ borrow: function (j, st) { if (st.t[j] === 1) st.t[j] = 9; else if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); } }, 0, 2],
  'one-is-ten': [{ borrow: function (j, st) { if (st.t[j] === 1) st.t[j] = 10; else if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); } }, 1, 1],
  'one-like-zero': [{ borrow: function (j, st) { if (j >= st.L) return; if (st.t[j] < 2 && j < st.L - 1) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); } }, 1, 3],
  'top-zero-is-ten': [{ col: function (i, t, b) { return t === 0 && b != null ? 10 - b : undefined; } }, 0, 1],
  'zero-after-borrow-is-n': [{ col: function (i, t, b, st) { return b != null && st.hit[i] && t === 0 ? b : undefined; } }, 1, 6],
  'same-digits-keep': [{ col: function (i, t, b) { return t === b ? t : undefined; } }, 0, 1],
  'n-take-zero-is-zero': [{ col: function (i, t, b) { return b === 0 && t !== 0 ? 0 : undefined; } }, 0, 2],
  'both-zero-rule': [{ col: function (i, t, b) { return b != null && (t === 0 || b === 0) ? 0 : undefined; } }, 0, 3],
  'flip-at-zero': [{ col: function (i, t, b, st) { return b != null && t < b && st.t[i + 1] === 0 ? Math.abs(t - b) : undefined; } }, 0, 5],
  'top-at-zero': [{ col: function (i, t, b, st) { return b != null && t < b && st.t[i + 1] === 0 ? t : undefined; } }, 0, 1],
  'borrow-into-one-ten': [{ col: function (i, t, b, st) { if (b == null || t >= b || t !== 1) return undefined; st.take(i + 1, st); return 10 - b; } }, 0, 5],
  'nine-not-ten': [{ borrow: function (j, st) { if (j >= st.L) return; if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); }, col: function (i, t, b, st) { if (t === 0 && b && st.t[i + 1] === 0) { st.take(i + 1, st); return 9 - b; } return undefined; } }, 3, 3],
  'stop-at-two-zeros': [{ borrow: function (j, st) { if (st.t[j] === 0 && st.t[j + 1] === 0) return; if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); } }, 2, 1],
  'skip-zero-over-blank': [{ borrow: function (j, st) { while (j < st.L - 1 && st.t[j] === 0 && st.b[j] == null) j++; if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); } }, 0, 10],
  'skip-zero-over-zero': [{ borrow: function (j, st) { while (j < st.L - 1 && st.t[j] === 0 && st.b[j] === 0) j++; if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); } }, 1, 14],
  'borrow-from-below': [{ borrow: function (j, st) { if (st.t[j] === 0 && st.b[j]) st.b[j]--; else dec(st, j); } }, 0, 1],
  'keep-n-small-is-zero': [{ col: function (i, t, b) { return b == null ? undefined : t === 0 ? b : t < b ? 0 : undefined; } }, 4, 0],
  'drop-first-one': [{ end: function (st) { if (st.top[st.L - 1] === 1 && st.b[st.L - 1] == null) st.out.length = st.L - 1; } }, 0, 6],
  'stutter': [{ col: function (i, t, b, st) { return b == null && t >= st.b[st.b.length - 1] ? t - st.b[st.b.length - 1] : undefined; } }, 3, 0],
  'double-one': [{ borrow: function (j, st) { if (j >= st.L) return; if (st.t[j] === 1 && j < st.L - 1) { st.t[j] = 9; st.take(j + 1, st); } else if (st.t[j] === 0) { st.take(j + 1, st); st.t[j] = 9; } else dec(st, j); } }, 1, 2],
  'borrow-every-equal': [{ eager: 1 }, 1, 0],
  'add-instead': [null, 1, 0]
};
var subBugs = {};
Object.keys(SUB).forEach(function (id) {
  subBugs[id] = id === 'add-instead' ? function (a, b) { return a + b; } : function (a, b) { return subtract(a, b, SUB[id][0]); };
});

// ---------- addition ----------
function columns(A, B, rule) {
  var a = digits(A), b = digits(B), L = Math.max(a.length, b.length), c = 0, out = '', i, v = '';
  for (i = 0; i < L; i++) {
    var s = (a[i] || 0) + (b[i] || 0) + (rule === 'drop' || rule === 'both' ? 0 : rule === 'always' && i ? 1 : c);
    if (rule === 'swap' && s > 9 && i < L - 1) { c = s % 10; v = Math.floor(s / 10) + v; continue; }
    c = s > 9 ? 1 : 0;
    v = (i === L - 1 || rule === 'both' ? s : s % 10) + v;
  }
  return +(v + out);
}
var addBugs = {
  'carry-dropped': function (a, b) { return columns(a, b, 'drop'); },
  'carry-written': function (a, b) { return columns(a, b, 'both'); },
  'carry-always': function (a, b) { return columns(a, b, 'always'); },
  'carry-swapped': function (a, b) { return columns(a, b, 'swap'); },
  'lined-up-left': function (a, b) { var x = String(a), y = String(b); while (y.length < x.length) y += '0'; while (x.length < y.length) x += '0'; return +x + +y; },
  'one-to-every': function (a, b) { if (String(Math.min(a, b)).length > 1 || Math.max(a, b) < 10) return null; var s = Math.min(a, b), v = ''; String(Math.max(a, b)).split('').forEach(function (d) { v += +d + s; }); return +v; },
  'last-carry-lost': function (a, b) { var s = String(a + b), L = Math.max(String(a).length, String(b).length); return s.length > L ? +s.slice(1) : null; },
  'took-away': function (a, b) { return Math.abs(a - b); },
  'side-by-side': function (a, b) { return a < 10 && b < 10 ? +('' + a + b) : null; },
  'all-digits': function (a, b) { var t = 0; (a + '' + b).split('').forEach(function (d) { t += +d; }); return a > 9 || b > 9 ? t : null; }
};

// ---------- multiplication ----------
function byOne(A, m, rule) {
  var a = digits(A), c = 0, v = '', i;
  for (i = 0; i < a.length; i++) {
    var p = rule === 'zero-keeps' && a[i] === 0 ? m : rule === 'carry-first' ? (a[i] + c) * m : rule === 'units-only' && i ? a[i] : a[i] * m;
    var s = p + (rule === 'drop' || rule === 'both' || rule === 'carry-first' ? 0 : c);
    if (rule === 'swap' && s > 9 && i < a.length - 1) { c = s % 10; v = Math.floor(s / 10) + v; continue; }
    c = Math.floor(s / 10);
    v = (i === a.length - 1 || rule === 'both' ? s : s % 10) + v;
  }
  return +v;
}
function big(a, b) { return a >= b ? [a, b] : [b, a]; }
function one(rule) { return function (a, b) { var q = big(a, b); return q[1] < 10 ? byOne(q[0], q[1], rule) : null; }; }
function two(f) { return function (a, b) { var q = big(a, b); if (q[1] < 10 || q[1] > 99 || q[0] > 999) return null; return f(q[0], Math.floor(q[1] / 10), q[1] % 10, q[1]) || null; }; }
var mulBugs = {
  'added': function (a, b) { return a + b; },
  'carry-dropped': one('drop'), 'carry-written': one('both'), 'carry-first': one('carry-first'), 'carry-swapped': one('swap'),
  'zero-keeps': one('zero-keeps'), 'units-only': one('units-only'),
  'no-shift': two(function (a, t, u) { return a * u + a * t; }),
  'units-row-only': two(function (a, t, u) { return a * u; }),
  'tens-row-only': two(function (a, t) { return a * t * 10; }),
  'straight-down': two(function (a, t, u) { if (a > 99) return null; return Math.floor(a / 10) * t * 100 + (a % 10) * u; }),
  'one-row-short': function (a, b) { return a * b - a; }, 'one-row-more': function (a, b) { return a * b + a; },
  'one-short': function (a, b) { return a * b - b; }, 'one-more': function (a, b) { return a * b + b; },
  'zeros-missed': function (a, b) { var p = a * b; return (a % 10 === 0 || b % 10 === 0) && p % 10 === 0 ? p / 10 : null; },
  'zeros-extra': function (a, b) { return a % 10 === 0 || b % 10 === 0 ? a * b * 10 : null; }
};

// ---------- division ----------
function shareOut(a, b, rule) {
  var d = String(a).split(''), c = 0, v = '', i;
  for (i = 0; i < d.length; i++) {
    var n = c * 10 + +d[i], q = Math.floor(n / b);
    c = rule === 'left-lost' ? 0 : n % b;
    if (rule === 'zero-missed' && q === 0) continue;
    if (v === '' && q === 0) continue;
    v += q;
  }
  return v === '' ? null : +v;
}
var divBugs = {
  'left-lost': function (a, b) { return shareOut(a, b, 'left-lost'); },
  'zero-missed': function (a, b) { return shareOut(a, b, 'zero-missed'); },
  'last-zero-missed': function (a, b) { var q = Math.floor(a / b); return q % 10 === 0 && q > 9 ? q / 10 : null; },
  'backwards': function (a, b) { var q = Math.floor(a / b); return q > 9 && q % 10 ? +String(q).split('').reverse().join('') : null; },
  'took-away': function (a, b) { return a - b; },
  'multiplied': function (a, b) { return a * b; },
  'left-stuck-on': function (a, b) { return a % b ? +('' + Math.floor(a / b) + a % b) : null; },
  'gave-back': function (a, b) { return b; }
};

export var BUGS = { sub: subBugs, add: addBugs, mul: mulBugs, div: divBugs };
var RIGHT = { add: function (a, b) { return a + b; }, sub: function (a, b) { return a - b; }, mul: function (a, b) { return a * b; }, div: function (a, b) { return Math.floor(a / b); } };
export function subWeight(id) { return SUB[id] ? SUB[id][1] * 2 + SUB[id][2] + 1 : 3; }
var COMMON = { 'carry-dropped': 40, 'carry-written': 22, 'no-shift': 40, 'left-lost': 30, 'zero-missed': 36, 'lined-up-left': 20, 'added': 26, 'took-away': 14, 'straight-down': 24, 'units-row-only': 16 };
function weight(op, id) { return op === 'sub' ? subWeight(id) : COMMON[id] || 6; }

function clean(v) { return typeof v === 'number' && isFinite(v) && v >= 0 ? v : null; }

// A plan is a chain of steps such as [['mul',12,14],['add','#0',6]], where '#0' is the result of step 0.
export function solve(plan, bent) { // bent: {at, fn}
  var got = [], i, k;
  for (i = 0; i < plan.length; i++) {
    var s = plan[i], a = val(s[1], got), b = val(s[2], got), f = bent && bent.at === i ? bent.fn : RIGHT[s[0]];
    if (a == null || b == null) return null;
    k = f(a, b); if (bent && bent.at === i) k = clean(k);
    if (k == null) return null;
    got.push(k);
  }
  return got[got.length - 1];
}
function val(x, got) { return typeof x === 'string' ? got[+x.slice(1)] : x; }

// How did someone get `wrong`? Returns the best explanation, or null.
//   {op, id, at, a, b, got}      a method slip in step `at`
//   {idea}                       a wrong idea about the whole problem
//   {op:'fact', at, a, b, got}   right method, one table or adding fact off
export function readMistake(plan, wrong, ideas) {
  var best = [], i, id, right = solve(plan);
  (ideas || []).forEach(function (d) { if (d.v === wrong && d.v !== right) best.push({ idea: d.id, w: d.w || 60, x: d }); });
  for (i = 0; i < plan.length; i++) {
    var op = plan[i][0], list = BUGS[op], got = trail(plan, i);
    for (id in list) {
      if (solve(plan, { at: i, fn: list[id] }) === wrong && wrong !== right) best.push({ op: op, id: id, at: i, a: got[0], b: got[1], got: list[id](got[0], got[1]), w: weight(op, id) });
    }
  }
  if (!best.length) for (i = 0; i < plan.length; i++) {
    var g = trail(plan, i), f = oneFact(plan[i][0], g[0], g[1], function (v) { return solve(plan, { at: i, fn: function () { return v; } }) === wrong; });
    if (f) { f.op = 'fact'; f.kind = plan[i][0]; f.at = i; f.w = 2; best.push(f); break; }
  }
  best.sort(function (p, q) { return q.w - p.w; });
  if (!best.length) return null;
  best[0].others = best.length - 1;
  return best[0];
}
function trail(plan, at) { // the two numbers that step `at` really works on
  var got = [], i; for (i = 0; i < at; i++) got.push(RIGHT[plan[i][0]](val(plan[i][1], got), val(plan[i][2], got)));
  return [val(plan[at][1], got), val(plan[at][2], got)];
}
// The method was fine but one small fact was off, such as 7 x 8 = 54.
function oneFact(op, a, b, fits) {
  var i, j, k, d, D = [-1, 1, -2, 2, -10, 10], A = digits(a), B = digits(b);
  if (op === 'mul') for (i = 0; i < A.length; i++) for (j = 0; j < B.length; j++) if (A[i] > 1 && B[j] > 1) {
    var near = D.concat([-A[i], A[i], -B[j], B[j]]);
    for (k = 0; k < near.length; k++) { d = near[k]; if (A[i] * B[j] + d > 0 && fits(a * b + d * Math.pow(10, i + j))) return { a: A[i], b: B[j], got: A[i] * B[j] + d, right: A[i] * B[j] }; }
  }
  if (op === 'add' || op === 'sub') for (i = 0; i < Math.max(A.length, B.length); i++) for (k = 0; k < 2; k++) {
    d = D[k]; var r = op === 'add' ? a + b : a - b, x = A[i] || 0, y = B[i] || 0;
    if (r + d * Math.pow(10, i) >= 0 && fits(r + d * Math.pow(10, i))) { if (op === 'sub' && x < y) x += 10; return { a: x, b: y, got: (op === 'add' ? x + y : x - y) + d, right: op === 'add' ? x + y : x - y }; }
  }
  if (op === 'div') for (k = 0; k < 2; k++) if (fits(Math.floor(a / b) + D[k])) return { a: a, b: b, got: Math.floor(a / b) + D[k], right: Math.floor(a / b) };
  return null;
}
