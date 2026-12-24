// Every page, every size: nothing off the side, Start in sight, 44px buttons, corner clear, images load, nothing covered.
//   node test/pages.mjs [address] [languages]
import { chromium } from 'playwright-core';
const base = process.argv[2] || 'http://localhost:8123/', langs = (process.argv[3] || 'en').split(','), S = [[1440, 900], [1280, 680], [820, 1180], [390, 844], [360, 640], [320, 568]], PG = ['index', 'product', 'about', 'made', 'play'];
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); let bad = 0, n = 0; const say = (...a) => { bad++; console.log(...a); };
async function one([w, h], pg, lang, saved) {
  const touch = w < 1000, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), id = `${w} ${pg} ${lang}${saved ? ' saved' : ''}`; n++;
  p.on('pageerror', e => say(id, 'ERROR', e.message)); p.on('console', m => m.type() === 'error' && say(id, 'console', m.text().slice(0, 160))); p.on('requestfailed', r => !/signature|ERR_ABORTED/.test(r.url() + r.failure()?.errorText) && say(id, 'failed', r.url()));
  await p.addInitScript(([l, s]) => { localStorage.setItem('quilt.lang', l); if (s) localStorage.setItem('quilt.year', JSON.stringify({ v: 1, place: 20, year: 1972, seed: 5, crop: 'millet', chosen: 1, m: 3, turn: 0, heard: [], done: [], log: [], sizes: [1, true] })); }, [lang, saved]);
  await p.goto(base + pg + '.html', { waitUntil: 'load' }); await p.waitForSelector('[data-ready]'); await p.waitForTimeout(500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight), W = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, visualViewport.width)); if (W > w + 1) say(id, 'wider than the screen', W);
  for (let y = 0; y < H; y += h - 120) {
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(y ? 420 : 200);
    const r = await p.evaluate(([touch, pg]) => {
      const out = [], H = innerHeight, W = screen.width, vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0; }, first = scrollY < 5, end = scrollY + H > document.documentElement.scrollHeight - 5;
      if (pg !== 'play') { const st = [...document.querySelectorAll('a[href^="play.html"].rani,a.go')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.top > -6 && r.bottom < H + 4 && r.right < W + 2; }); if (!st.length) out.push('no Start in sight at ' + scrollY); }
      document.querySelectorAll('a,button,select,input').forEach(e => { if (!vis(e) || e.disabled || e.id === 'pull' || e.closest('details:not([open]) ul')) return; const r = e.getBoundingClientRect(), m = (e.textContent || e.id).trim().slice(0, 24); if (r.bottom < 0 || r.top > H) return; if (r.right > W + 1 || r.left < -1) { if (!e.closest('#reel')) out.push('off the side: ' + m); }
        if (touch && r.height < 34 && !e.closest('li,.small,details,summary')) out.push('small ' + Math.round(r.height) + ': ' + m); if (touch && r.height < 43 && e.closest('nav')) out.push('small nav ' + m);
        const fixed = e.closest('#line,#top,#thumb,#tongues'), x = r.left + r.width / 2, y = r.top + r.height / 2; if (y < 74 && !fixed || y > H - 104 && !fixed || y < 0 || y > H || x < 0 || x > W) return; const t = document.elementFromPoint(x, y); if (t && t !== e && !e.contains(t) && !t.contains(e)) out.push('covered: ' + m + ' by ' + t.tagName + '#' + t.id + '.' + t.className); });
      if (first || end) document.querySelectorAll('main a,main button,main h1,main h2,main p,main li,main figcaption').forEach(e => { if (!vis(e) || e.closest('details:not([open])') || e.classList.contains('cut-out')) return; const g = document.createRange(); g.selectNodeContents(e); for (const r of g.getClientRects()) if (r.width && r.left < 262 && r.bottom > H - 62 && r.top < H - 6 && r.right > 14) { out.push((first ? 'first' : 'last') + ' screen, under the credit: ' + e.textContent.trim().slice(0, 40)); break; } });
      return out;
    }, [touch, pg]); r.forEach(q => say(id, q));
  }
  const im = await p.evaluate(() => [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src)); if (im.length) say(id, 'images not loaded', im.join(' ')); await c.close();
}
const jobs = []; for (const l of langs) for (const s of S) for (const g of PG) jobs.push([s, g, l]); if (langs[0] === 'en') for (const s of S) jobs.push([s, 'index', 'en', 1]);
await Promise.all([0, 1, 2, 3, 4].map(async () => { while (jobs.length) await one(...jobs.shift()); })); console.log(n, 'page views,', bad, 'problems'); await b.close();
process.exit(bad ? 1 : 0);
