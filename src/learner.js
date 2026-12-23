// Finds the right size of sum without a test. Beej keeps a thousand imagined learners,
// spread the way ASER 2024 found real village children spread, and lets every
// answer make some of them less likely. The ones left standing choose the next sum.
import { rng } from './rng.js';
import { JOBS } from './jobs.js';

// How hard each job is at its four sizes, in school years.
export var HARD = {
  sow: [1.6, 3, 4, 5.2], rain: [1, 2.1, 3, 3.8], fence: [2.4, 3.4, 4.4, 5.2], well: [1, 2.6, 3.8, 6],
  share: [2, 3.6, 4.2, 5.6], bazaar: [1.8, 3.6, 4.6, 5.8], roti: [2, 4.4, 5.2, 6], loan: [2.4, 4.6, 5.4, 6.4],
  tree: [3, 4.8, 5.6, 6.6], scale: [2, 4.2, 5.4, 7], level: [3.2, 4.2, 5, 5.8], dance: [2.4, 4, 5, 6.2]
};
// Share of all rural children, Std I to VIII together, who can at least: read numbers to 9,
// to 99, take away with borrowing, divide (ASER 2024, Table 7, plain mean of the eight rows).
export var ASER = [[.6, .936], [1.6, .755], [2.6, .447], [4.2, .242]];

export function ability(u) { // the skill, in school years, that a share u of children reach
  var pts = [[0, 1]].concat(ASER, [[8.5, 0]]), i;
  for (i = 1; i < pts.length; i++) if (u >= pts[i][1]) { var a = pts[i - 1], b = pts[i]; return a[0] + (a[1] - u) / (a[1] - b[1]) * (b[0] - a[0]); }
  return 8.5;
}
function know(gap) { return 1 / (1 + Math.exp(-gap * 2.6)); }
export var SLIP = .06, LUCK = .04;

export function newLearner(seed, n) {
  var r = rng(seed || 1), kids = [], i;
  n = n || 1000;
  // Older learners and grown-ups play too, so a third are drawn from the upper half.
  for (i = 0; i < n; i++) { var u = r(); if (i % 3 === 0) u *= .5; var k = { t: ability(u), w: 1 / n, own: {} }; JOBS.forEach(function (j) { k.own[j] = (r() + r() - 1) * .9; }); kids.push(k); }
  return kids;
}
function chance(k, job, size) { return LUCK + (1 - SLIP - LUCK) * know(k.t + k.own[job] - HARD[job][size]); }
export function expect(kids, job, size) { var p = 0; for (var i = 0; i < kids.length; i++) p += kids[i].w * chance(kids[i], job, size); return p; }
export function hear(kids, job, size, right) {
  var s = 0, i, p; for (i = 0; i < kids.length; i++) { p = chance(kids[i], job, size); kids[i].w *= right ? p : 1 - p; s += kids[i].w; }
  for (i = 0; i < kids.length; i++) kids[i].w /= s;
}
// The hardest size they will probably manage: a stretch, not a wall.
export function pickSize(kids, job) { for (var z = 3; z > 0; z--) if (expect(kids, job, z) >= .62) return z; return 0; }
export function level(kids) { var s = 0; for (var i = 0; i < kids.length; i++) s += kids[i].w * kids[i].t; return s; }
