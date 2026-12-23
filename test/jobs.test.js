import test from 'node:test';
import assert from 'node:assert/strict';
import { JOBS, makeJob, isRight, value, readJob } from '../src/jobs.js';
import { rng } from '../src/rng.js';
import { RAIN } from '../src/rain-data.js';
import { rainOf, PLACES } from '../src/rain.js';
import { newLearner, hear, pickSize, level, HARD, ability, ASER } from '../src/learner.js';

function someYear(r) { let rain, place, year; do { place = r.int(0, PLACES.length - 1); year = r.int(1906, 2017); rain = rainOf(place, year); } while (!rain); return { place, year, rain, grain: r.int(120, 1100) }; }
test('20,000 jobs: whole answers, sane size, own answer is right, wrong ideas are wrong', () => {
  const r = rng(42);
  for (let i = 0; i < 20000; i++) {
    const name = JOBS[i % 12], z = r.int(0, 3), j = makeJob(name, z, r, someYear(r));
    assert.ok(isRight(j, j.answer)); const v = value(j.answer);
    assert.ok(Number.isFinite(v) && (v > 0 || j.sign), name + z + JSON.stringify(j));
    if (!j.frac) assert.ok(Number.isInteger(v), name + z + JSON.stringify(j));
    assert.ok(Math.abs(v) < 20000, name + z + JSON.stringify(j));
    for (const d of j.ideas) assert.notEqual(value(d.v), v, name + z + d.id);
  }
});
test('every wrong idea is recognised when someone writes it', () => {
  const r = rng(9);
  for (let i = 0; i < 4000; i++) { const j = makeJob(JOBS[i % 12], r.int(0, 3), r, someYear(r)); for (const d of j.ideas) { assert.ok(readJob(j, d.v), j.name + d.id); } }
});
test('rain table: 36 places, no broken months', () => {
  assert.equal(RAIN.length, 36);
  let n = 0; for (let p = 0; p < 36; p++) for (let y = 1901; y <= 2017; y++) { const v = rainOf(p, y); if (v) { n++; for (const m of v) assert.ok(m >= 0 && m < 4000); } }
  assert.equal(n, 4162);
});
test('imagined learners start out spread like ASER 2024', () => {
  for (const [t, share] of ASER) { let n = 0; for (let i = 0; i < 10000; i++) if (ability((i + .5) / 10000) >= t) n++; assert.ok(Math.abs(n / 10000 - share) < .01); }
});
test('a year of answers finds a stranger’s level', () => {
  const r = rng(5); let err = 0, n = 0, base = 0;
  for (let s = 0; s < 120; s++) {
    const t = r.span(.8, 7.5), kids = newLearner(s + 1);
    for (const j of JOBS) for (let q = 0; q < 2; q++) { const z = pickSize(kids, j), gap = t + r.span(-.5, .5) - HARD[j][z]; hear(kids, j, z, r() < .05 + .88 / (1 + Math.exp(-gap * 2))); }
    err += Math.abs(level(kids) - t); base += Math.abs(level(newLearner(s + 1)) - t); n++;
  }
  console.log('mean error', (err / n).toFixed(2), 'school years; without answers', (base / n).toFixed(2));
  assert.ok(err / n < .65);
});
