// Opens every patch in every language on many screens and checks that nothing is cut off or covered.
//   npx http-server -p 8123 .   then   node tools/fit.mjs [url] [languages]
import { chromium } from 'playwright-core';
const url = process.argv[2] || 'http://localhost:8123/play.html', sizes = [[320, 568], [360, 640], [375, 667], [390, 664], [390, 760], [390, 844], [412, 915], [820, 1180], [740, 360], [1024, 640], [1366, 768], [1920, 1080]];
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); let bad = 0, n = 0;
await Promise.all((process.argv[3] || 'en,hi,kn').split(',').map(async lang => { for (const [width, height] of sizes) {
  const touch = width < 1000, c = await b.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch }), p = await c.newPage(); await p.addInitScript(l => localStorage.setItem('quilt.lang', l), lang);
  await p.goto(url); await p.waitForSelector('body[data-ready]'); await p.evaluate(() => quilt.begin(20, 1972)); await p.waitForFunction(() => quilt.debug().G);
  const out = await p.evaluate(async () => { const wrong = [], box = e => e.getBoundingClientRect(), nap = ms => new Promise(r => setTimeout(r, ms)); let n = 0; await nap(2500); quilt.test('sow', 1); await nap(700);
    for (const s of ['sow', 'rain', 'fence', 'well', 'share', 'bazaar', 'roti', 'loan', 'tree', 'scale', 'level', 'dance']) for (const z of [1, 2, 3]) { quilt.test(s, z); await nap(30); n++; const P = box(document.getElementById('panel')), q = document.getElementById('q'), Q = box(q), A = box(document.getElementById('ans')), R = document.createRange(); R.selectNodeContents(q); const T = R.getBoundingClientRect(), keys = [...document.querySelectorAll('#keys button')].filter(e => e.offsetParent), at = s + z;
      if (T.top < P.top + 5) wrong.push(at + ' words start above the panel by ' + Math.round(P.top + 5 - T.top)); if (T.bottom > A.top + 6) wrong.push(at + ' words run into the answer by ' + Math.round(T.bottom - A.top)); if (T.left < 0 || T.right > innerWidth) wrong.push(at + ' words too wide');
      if (keys.length) { const K = keys.map(box), low = Math.max(...K.map(k => k.bottom)); if (low > innerHeight - 4) wrong.push(at + ' keys cut off by ' + Math.round(low - innerHeight + 4)); if (K[0].top < A.bottom - 1) wrong.push(at + ' keys cover the answer'); if (innerWidth < 1000 && K.some(k => k.left < 46 && k.bottom > innerHeight - 46 && P.left < 46)) wrong.push(at + ' a key is under the dot'); } }
    return { wrong, n }; });
  n += out.n; bad += out.wrong.length; if (out.wrong.length) console.log(lang, width + 'x' + height, out.wrong.slice(0, 5).join('; '), out.wrong.length); await c.close(); } }));
await b.close(); console.log(n + ' screens looked at, ' + bad + ' problems'); process.exit(bad ? 1 : 0);
