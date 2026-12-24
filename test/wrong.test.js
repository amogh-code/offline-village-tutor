import test from 'node:test';
import assert from 'node:assert/strict';
import { RECORD as VANLEHN } from '../src/record.js';
import { BUGS, SUB, readMistake, solve } from '../src/wrong.js';

test('every subtraction method lands on the answer recorded for real children', () => {
  const bad = VANLEHN.filter(([id, a, b, w]) => BUGS.sub[id](a, b) !== w).map(([id, a, b, w]) => `${id}: ${a}-${b} gave ${BUGS.sub[id](a, b)}, recorded ${w}`);
  assert.deepEqual(bad, []);
  assert.equal(new Set(VANLEHN.map(v => v[0])).size, Object.keys(SUB).length);
});
test('the reader finds a method for every recorded answer', () => {
  for (const [, a, b, w] of VANLEHN) assert.ok(readMistake([['sub', a, b]], w), `${a}-${b}=${w}`);
});
test('right answers are never called mistakes', () => {
  for (let a = 10; a < 400; a += 7) for (let b = 3; b < a; b += 11) for (const op of ['add', 'sub', 'mul', 'div']) {
    const p = [[op, a, b]]; assert.equal(readMistake(p, solve(p)), null);
  }
});
test('published error patterns in the other operations', () => {
  const f = (op, a, b, w, id) => assert.equal(readMistake([[op, a, b]], w).id, id);
  f('add', 77, 54, 121, 'carry-dropped'); f('sub', 321, 245, 124, 'small-from-big'); f('mul', 56, 2, 102, 'carry-dropped');
  f('add', 37, 48, 715, 'carry-written'); f('mul', 46, 3, 158, 'carry-first'); f('div', 612, 6, 12, 'zero-missed'); f('mul', 23, 14, 115, 'no-shift');
});
test('one wrong table fact inside a long sum is found', () => {
  const m = readMistake([['mul', 47, 8]], 374); assert.equal(m.op, 'fact'); assert.deepEqual([m.a, m.b, m.got], [7, 8, 54]);
});
