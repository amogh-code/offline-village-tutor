// Takes every picture in shots/ by playing the real thing.   npx http-server -p 8123 .   then   node tools/pictures.mjs
import { chromium } from 'playwright-core'; import { writeFileSync } from 'node:fs';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }), url = 'http://localhost:8123/';
async function open(path, width, height, scale = 1, phone = false) { const p = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone })).newPage(); await p.goto(url + path); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(900); return p; }
const jpg = (p, n) => p.screenshot({ path: `shots/${n}.jpg`, type: 'jpeg', quality: 84 });
async function webp(p, n, q = .84) { const png = (await p.screenshot()).toString('base64'), d = await p.evaluate(async ([s, q]) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', q); }, [png, q]); writeFileSync(`shots/${n}.webp`, Buffer.from(d.split(',')[1], 'base64')); }
const say = async (p, w, phone) => { for (const k of w) phone ? await p.click(`#keys button[aria-label="${k}"]`) : await p.keyboard.type(k); }, sew = (p, phone) => phone ? p.click('#keys .ok') : p.keyboard.press('Enter');

for (const [tail, w, h, s, phone] of [['l', 1280, 800, 1.25, false], ['p', 390, 760, 2, true]]) {
  const p = await open('play.html?patch=bazaar', w, h, s, phone); await p.waitForFunction(() => quilt.debug().D && quilt.debug().D.job); await p.waitForTimeout(1600);
  await p.evaluate(() => quilt.test('bazaar', 1)); await p.waitForTimeout(900); await say(p, (await p.evaluate(() => String(quilt.debug().D.job.answer))).slice(0, 1), phone); await p.waitForTimeout(500); await webp(p, 'answer-' + tail);
  await p.evaluate(() => quilt.test('fence', 1)); await p.waitForTimeout(900); const n = await p.evaluate(() => quilt.debug().D.job.n); await say(p, String(n.l + n.w), phone); await sew(p, phone); await p.waitForTimeout(5200); await webp(p, 'happen-' + tail);
  await p.click('#next'); await p.waitForTimeout(1200); await p.evaluate(() => { quilt.debug().G.turn = 1; }); await say(p, await p.evaluate(() => String(quilt.debug().D.job.answer)), phone); await sew(p, phone); await p.waitForFunction(() => !quilt.debug().busy && !document.getElementById('slip').hidden); await p.waitForTimeout(700); await p.click('#next'); await p.waitForTimeout(850); await webp(p, 'fix-' + tail); await p.close();
}
let p = await open('play.html', 1200, 630); await p.focus('#stage'); await p.keyboard.press('Enter'); await p.waitForSelector('#go:not([hidden])'); await p.evaluate(() => ['go', 'tongues', 'home'].forEach(i => { document.getElementById(i).style.display = 'none'; })); await p.waitForTimeout(500); await jpg(p, 'card');
writeFileSync('shots/quilt.webp', Buffer.from((await p.evaluate(() => { const c = quilt.sample(.3), d = document.createElement('canvas'); d.width = 1100; d.height = Math.round(1100 * c.height / c.width); d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); return d.toDataURL('image/webp', .84); })).split(',')[1], 'base64'));
p = await open('index.html', 1280, 800); await p.waitForTimeout(3000); await jpg(p, 'home');
p = await open('play.html?patch=rain', 1280, 800); await p.waitForTimeout(3200);
for (const [n, z] of [['rain', 2], ['dance', 2]]) { await p.evaluate(([n, z]) => quilt.test(n, z), [n, z]); await p.waitForTimeout(600); await say(p, await p.evaluate(() => String(quilt.debug().D.job.answer))); await sew(p); await p.waitForTimeout(3800); await jpg(p, n); }
p = await open('product.html', 1280, 800); await p.focus('#slip'); await p.keyboard.press('Enter'); await p.waitForTimeout(1600); await p.evaluate(() => document.activeElement.blur()); await jpg(p, 'peel');
p = await open('made.html', 1280, 800); await p.fill('#pull', '100'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(1500); await jpg(p, 'made'); await b.close();
