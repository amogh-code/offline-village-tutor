// Dev helper: node tools/shot.mjs url out.png width height [scale]
import { chromium } from 'playwright-core';
const [,, url, out, w = 1400, h = 1000, s = 1] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +s });
p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(url); await p.waitForTimeout(1200); await p.screenshot({ path: out }); await b.close();
