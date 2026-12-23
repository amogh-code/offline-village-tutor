import test from 'node:test';
import assert from 'node:assert/strict';
import { readMistake, BUGS } from '../src/wrong.js';
import { explain, setLang, allWords } from '../src/words.js';
import { rng } from '../src/rng.js';

test('what it says about a subtraction is true of that subtraction', () => {
  setLang('en'); const r = rng(11), heard = {}; let n = 0;
  for (let k = 0; k < 20000; k++) {
    const a = r.int(20, k % 2 ? 999 : 9999), b = r.int(2, a - 1);
    for (const id in BUGS.sub) {
      const w = BUGS.sub[id](a, b); if (w == null || w === a - b || !(w >= 0)) continue; const m = readMistake([['sub', a, b]], w), s = explain(m, {}) || assert.fail(a + '-' + b + '=' + w + JSON.stringify(m)), at = `${a} - ${b} = ${w}: ${s}`; n++; heard[s.replace(/\d+/g, '#')] = 1;
      const A = String(a), B = String(b), lent = /[01]/.test(A);
      if (/borrowed from 0/.test(s)) assert.ok(A.includes('0'), at);
      if (/can’t give away/.test(s)) { assert.ok(lent, at); assert.ok(B.includes(s.match(/away (\d)/)[1]), at); }
      if (/you wrote 0/.test(s)) assert.ok(/0/.test(String(w)) || String(w).length < A.length, at);
      if (/Take away 0/.test(s)) assert.ok(B.includes('0'), at);
      if (/was bigger/.test(s)) { const [, big, small] = s.match(/^(\d) was bigger, so you took (\d)/); assert.ok(+big > +small && B.includes(big) && A.includes(small), at); }
      if (/You added/.test(s)) assert.equal(w, a + b, at);
    }
  }
  assert.ok(n > 100000); assert.ok(Object.keys(heard).length >= 10);
});
test('every line exists in all three languages, with the same blanks to fill', () => {
  const W = allWords(), blanks = s => (String(s).match(/\{\w+\}/g) || []).sort().join();
  for (const l of ['hi', 'kn']) { for (const k in W.en) { assert.ok(W[l][k] != null, l + ' ' + k); if (typeof W.en[k] === 'string') assert.equal(blanks(W[l][k]), blanks(W.en[k]), l + ' ' + k); } for (const k in W.en.why) { assert.ok(W[l].why[k], l + ' why ' + k); assert.equal(blanks(W[l].why[k]), blanks(W.en.why[k]), l + ' why ' + k); } }
});
