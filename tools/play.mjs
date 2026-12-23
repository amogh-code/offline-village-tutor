// Plays a whole year in a real browser and fails on any error.
//   npx http-server -p 8123 .   then   node tools/play.mjs [url] [phone|laptop] [en|hi|kn] [shots folder]
import { chromium } from 'playwright-core'; import assert from 'node:assert/strict';
const [,, url = 'http://localhost:8123/index.html', kind = 'phone', lang = 'en', shots = ''] = process.argv, phone = kind === 'phone';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } });
const p = await c.newPage(), bad = []; p.on('pageerror', e => bad.push(e.stack.slice(0, 300))); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) bad.push(m.text()); });
await p.addInitScript(l => { if (!localStorage.getItem('quilt.lang')) localStorage.setItem('quilt.lang', l); }, lang);
const see = () => p.evaluate(() => { const q = quilt.debug(), g = q.G, d = q.D; return { mode: q.mode, m: g && g.m, turn: g && g.turn, scene: d && d.scene, t: d && d.t, ans: d && d.job ? String(d.job.answer) : null, name: d && d.job && d.job.name, q: document.getElementById('q').textContent, keys: !document.getElementById('ask').hidden && document.getElementById('panel').className === 'ask', next: !document.getElementById('slip').hidden && !document.getElementById('panel').hidden && !q.busy }; });
const tap = s => phone ? p.tap(s) : p.click(s), shot = async n => { if (shots) await p.screenshot({ path: `${shots}/${n}.png` }); };
const type = async a => { if (phone) for (const ch of a) await tap(ch === '-' ? '#k-minus' : ch === '/' ? '#k-slash' : `#keys button[aria-label="${ch}"]`); else await p.keyboard.type(a, { delay: 15 }); if (phone) await tap('#keys .ok'); else await p.keyboard.press('Enter'); };
const until = async (f, ms = 15000) => { const t = Date.now(); let s; do { s = await see(); if (f(s)) return s; await p.waitForTimeout(80); } while (Date.now() - t < ms); throw new Error('stuck: ' + JSON.stringify(s)); };
await p.goto(url); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(500); await shot('start');
await tap('#begin'); await p.waitForTimeout(900);
if (phone) { await p.touchscreen.tap(200, 400); } else { await p.mouse.move(110, 640); await p.mouse.down(); for (let i = 0; i <= 40; i++) { await p.mouse.move(110 + i * 29, 640 + Math.sin(i) * 8); await p.waitForTimeout(16); } await p.mouse.up(); }
await p.waitForSelector('#go:not([hidden])', { timeout: 9000 }); await shot('sewn'); await tap('#go');
await until(s => s.scene === 'choose' && s.mode === 'play'); await p.waitForTimeout(1200); if (phone) await tap('#pick button:nth-of-type(3)'); else await p.keyboard.press('ArrowRight');
let n = 0, wrong = 0, resumed = 0, seen = new Set(), last = '';
while (n < 24) {
  let s = await until(s => s.keys && s.t < 0 && s.ans && s.m + '.' + s.turn !== last || s.next || s.mode === 'end'); if (s.mode === 'end') break;
  if (s.next) { await tap('#next'); await p.waitForTimeout(150); continue; }
  last = s.m + '.' + s.turn; seen.add(s.name); assert.ok(s.q && !/undefined|NaN|\{/.test(s.q), s.q); if (shots) console.log(last, s.q, '=', s.ans);
  if (n % 5 === 2) { // get it wrong, twice
    const v = s.ans.includes('/') ? '1/9' : s.ans[0] === '-' ? '-40' : String(+s.ans + 3); await type(v); await until(s => s.next); await tap('#next'); await until(s => s.keys && s.t < 0); await p.waitForTimeout(200); await type(v); await until(s => s.next); await tap('#next'); await p.waitForTimeout(4500); wrong++; await until(s => s.next); await tap('#next');
  } else { await type(s.ans); await until(s => s.next); await shot('m' + last); await tap('#next'); }
  n++; await p.waitForTimeout(250);
  if (n === 9 && !resumed) { // close the page and come back
    await until(s => s.keys && s.t < 0 && s.m + '.' + s.turn !== last); const was = await see(); await p.reload(); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(400); await shot('back'); await tap('#skip'); const now = await until(s => s.keys && s.t < 0 && s.ans); assert.equal(now.m + '.' + now.turn, was.m + '.' + was.turn); assert.equal(now.q, was.q); resumed = 1; await p.waitForTimeout(1300); await shot('resumed'); last = ''; 
  }
}
for (let i = 0; i < 4; i++) { const s = await see(); if (s.next) await tap('#next'); await p.waitForTimeout(600); }
await until(s => s.mode === 'end'); await p.waitForSelector('#end:not([hidden])', { timeout: 9000 }); await p.waitForTimeout(1500); await shot('end');
const [d] = await Promise.all([p.waitForEvent('download'), tap('#keep')]); const file = await d.path(); if (shots) await d.saveAs(shots + '/kept.png'); assert.ok(file);
assert.equal(seen.size, 12); assert.deepEqual(bad, []); console.log(kind, lang, 'ok:', n, 'sums,', wrong, 'got wrong twice, resumed', resumed, ', kept', d.suggestedFilename()); await b.close();
