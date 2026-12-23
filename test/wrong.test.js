import test from 'node:test';
import assert from 'node:assert/strict';
import { BUGS, SUB, readMistake, solve } from '../src/wrong.js';

// Worked examples printed in VanLehn's catalogue of subtraction errors made by real
// children (ADA169361, appendix): the sum, and the wrong answer the child's method gives.
const VANLEHN = [
  ['small-from-big', 253, 118, 145], ['stop-at-zero', 203, 178, 35], ['across-zero', 303, 78, 135], ['no-pay-back', 143, 28, 125],
  ['zero-to-nine', 103, 45, 158], ['zero-take-n-is-n', 140, 21, 121], ['zero-take-n-is-zero', 140, 21, 120], ['pay-from-left', 602, 137, 375],
  ['borrow-once-then-flip', 133, 38, 115], ['zero-instead', 140, 28, 120], ['zero-to-ten-kept', 603, 138, 475], ['zero-is-ten', 800, 168, 742],
  ['pay-only-last', 313, 228, 95], ['skip-equal', 293, 198, 5], ['one-borrow-only', 1250, 1088, 262], ['forget-over-blank', 143, 88, 155],
  ['stop-when-blank', 178, 59, 19], ['units-only', 78, 52, 6], ['one-off-blank', 343, 28, 215], ['flip-when-borrowed', 133, 38, 115],
  ['one-is-nine', 113, 58, 145], ['one-is-ten', 913, 78, 935], ['one-like-zero', 313, 158, 145], ['top-zero-is-ten', 109, 81, 128],
  ['zero-after-borrow-is-n', 113, 28, 125], ['same-digits-keep', 235, 134, 131], ['n-take-zero-is-zero', 403, 208, 105], ['both-zero-rule', 308, 293, 105],
  ['flip-at-zero', 101, 56, 55], ['top-at-zero', 300, 39, 270], ['borrow-into-one-ten', 321, 89, 221], ['nine-not-ten', 400, 199, 200],
  ['stop-at-two-zeros', 1003, 358, 655], ['skip-zero-over-blank', 103, 8, 5], ['skip-zero-over-zero', 303, 208, 5], ['borrow-from-below', 203, 158, 65],
  ['keep-n-small-is-zero', 204, 119, 110], ['drop-first-one', 188, 33, 55], ['stutter', 4369, 22, 2147], ['double-one', 313, 128, 175],
  ['borrow-every-equal', 288, 83, 1105], ['add-instead', 118, 5, 123]
];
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
