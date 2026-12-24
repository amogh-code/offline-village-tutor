// The tool: languages, fingers and keys around the quilt, and the years of rain under it.
import * as game from './game.js';
import * as hero from './hero.js';
import * as snd from './sound.js';
import { V, quilting } from './stage.js';
import { canvas, DYE } from './cloth.js';
import { LANGS, setLang, lang, t, VOICE } from './words.js';
import { PLACES, FIRST, LAST, rainOf } from './rain.js';
import { JOBS } from './jobs.js';
import { rng } from './rng.js';
import { needle } from './shapes.js';
import { $, each, on, make, saved, DPR, fingers, heading, years, rainTouch, pick, mark } from './parts.js';

// ---- languages ----
function paintWords() {
  document.documentElement.lang = lang();
  each('[data-t]', function (e) { if (e.className.indexOf('cut-out') >= 0) heading(e); else e.textContent = t(e.getAttribute('data-t')); });
  $('go').textContent = t('go'); $('keep').textContent = t('keep'); $('again').textContent = t('again'); $('sewyear').textContent = t('pickGo'); $('sewit').textContent = t('sew');
  $('say').setAttribute('aria-label', t('say')); each('.hush', function (h) { h.setAttribute('aria-label', t('sound')); }); $('out').setAttribute('aria-label', t('back')); $('n1').textContent = t('know')[0]; $('n2').textContent = t('know')[1]; $('n3').textContent = t('know')[2];
  each('#tongues button', function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-l') === lang()); }); carry(); years();
}
function carry() { var o = old(); $('carry').hidden = !o; if (o) $('carry').textContent = t('carry', { m: t('months')[o.m % 12] }); } // a year that is half sewn is offered first
function speak(l) { setLang(l); saved('lang', l); paintWords(); game.relang(); }
function old() { return game.saved(); }

// ---- sound is off until it is asked for ----
function sound(q) { snd.mute(!q); if (sound.once) saved('sound', q ? '1' : '0'); each('.hush', function (h) { h.className = 'round hush' + (q ? '' : ' quiet'); h.setAttribute('aria-pressed', q); }); if (q && sound.once) { snd.wake(); snd.pluck(4); } sound.once = 1; }

function sign() { if (!mark()) return; if (game.where() !== 'hero') Amogh.tuck(true); } // the shared mark may arrive after play has begun
// ---- set up ----
function placeGo() { $('go').style.top = (hero.H.tall ? hero.H.mid : V.h - 44) + 'px'; }
var wasW = 0; function lay() { game.resize(); placeGo(); if (window.innerWidth !== wasW) { wasW = window.innerWidth; each('.cut-out', heading); years(); } }
function begin() {
  var L = saved('lang') || (/^hi/.test(navigator.language) ? 'hi' : /^kn/.test(navigator.language) ? 'kn' : 'en'); setLang(L);
  var hush = make('button', $('hush').innerHTML, 'round hush'); on(hush, 'click', function () { sound(snd.muted()); }); $('hush').className = 'round hush'; $('tongues').appendChild(hush); LANGS.forEach(function (l) { var b = make('button', l[1]); b.setAttribute('data-l', l[0]); b.setAttribute('aria-label', l[2]); b.lang = l[0]; on(b, 'click', function () { snd.wake(); snd.press(); speak(l[0]); }); $('tongues').appendChild(b); });
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok', '/', '-'].forEach(function (k) {
    var b = make('button', k === 'back' ? '<svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/></svg>' : k === 'ok' ? '<svg viewBox="0 0 24 24"><path d="M4 13l5 6L20 6"/></svg>' : k === '-' ? '−' : k, (k === 'ok' ? 'ok ' : '') + (k > 0 && k < 10 ? '' : 'low')); b.type = 'button';
    if (k === 'back') b.id = 'k-back'; if (k === '/') b.id = 'k-slash'; if (k === '-') b.id = 'k-minus'; b.setAttribute('aria-label', k === 'ok' ? 'OK' : k); on(b, 'click', function () { snd.wake(); game.key(k); }); $('keys').appendChild(b); });
  ['k-slash', 'k-minus'].forEach(function (k) { $('keys').insertBefore($(k), $('keys').getElementsByTagName('button')[9]); });
  each('[data-cloth]', function (s) { var c = s.getAttribute('data-cloth'); s.style.backgroundColor = c; s.style.backgroundImage = 'url(' + quilting(c, DPR, c === '#F4EDDC' ? 'rgba(190,160,110,.35)' : 'rgba(255,255,255,.22)').toDataURL() + ')'; s.style.backgroundSize = '240px 240px'; });
  var gold = 'url(' + quilting(DYE.haldi, DPR, 'rgba(255,255,255,.3)').toDataURL() + ')'; ['panel', 'bar'].forEach(function (i) { $(i).style.backgroundImage = gold; $(i).style.backgroundSize = '240px 240px'; });
  game.init($('cv')); fingers($('stage'), game.down, game.move, game.up, function (x, y) { return game.where() !== 'hero' || hero.H.far > 8 && !hero.H.done && Math.abs(x - hero.H.sx) > 0; });
  on($('go'), 'click', function () { game.begin(PLACES.indexOf('Marathwada'), 1972); }); on($('next'), 'click', game.pressNext); on($('out'), 'click', out); on($('shut'), 'click', out); on($('keep'), 'click', function () { snd.finish(); game.keep(); });
  on($('again'), 'click', function () { var r = rng(Date.now()), p, y; do { p = r.int(0, PLACES.length - 1); y = r.int(FIRST, LAST); } while (!rainOf(p, y)); game.begin(p, y); });
  on($('hush'), 'click', function () { sound(snd.muted()); }); on($('say'), 'click', function () { snd.say(game.question(), VOICE[lang()]); });
  on(document, 'keydown', function (e) {
    var k = e.key, m = game.where(); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (m === 'hero') { if ((k === 'Enter' || k === ' ') && (e.target === $('stage') || e.target === document.body)) { e.preventDefault(); snd.wake(); if (hero.H.done) $('go').click(); else game.auto(); } return; }
    if (m === 'end') { if (k === 'Escape') game.leave(); return; }
    if (k === 'Backspace') { e.preventDefault(); game.key('back'); } else if (/^[0-9]$/.test(k)) { var q = document.querySelector('#pick:not([hidden])'); game.key(k); } else if (k === '/' || k === '-') { e.preventDefault(); game.key(k); } else if (k === '*' || k === '#') game.key(k === '#' ? '-' : '/'); else if (k === 'Escape') out(); else if (k === 'm' || k === 'M') sound(snd.muted());
    else if (k === 'Enter' && !(e.target.tagName === 'BUTTON' && e.target.id !== 'next')) { e.preventDefault(); game.key('Enter'); }
    else if (/^Arrow(Left|Down|Right|Up)$/.test(k)) game.choose({ ArrowLeft: 'rice', ArrowDown: 'peanut', ArrowUp: 'peanut', ArrowRight: 'millet' }[k]);
  });
  rainTouch();
  on($('sewyear'), 'click', function () { game.begin(pick.place, pick.year); });
  function out() { if (game.debug().G.single) { location.href = 'product.html#patches'; return; } game.leave(); placeGo(); paintWords(); }
  game.store({ get: function () { return saved('year'); }, set: function (v) { saved('year', v); } });
  on($('carry'), 'click', resume);
  function resume() { var o = old(); if (o) game.begin(o.place, o.year, o); }
  on($('sewit'), 'click', function () { snd.wake(); game.key('ok'); }); on($('ans'), 'click', function () { if (document.body.className.indexOf('mouse') >= 0) document.body.className = document.body.className.indexOf('typing') >= 0 ? document.body.className.replace(/ ?typing/, '') : document.body.className + ' typing'; });
  // a mouse gets a needle to sew with, and no keypad in the way
  if (window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.body.className += ' mouse'; var nc = canvas(48, 40), nx = nc.getContext('2d'); nx.translate(2, 36); nx.rotate(-.7); needle(nx, 42); var url = nc.toDataURL(), css = make('style', '.mouse.playing #stage{cursor:url(' + url + ') 2 36,crosshair}'); document.head.appendChild(css);
    var lx = 0, ly = 0; on($('stage'), 'mousemove', function (e) { var r = $('stage').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; game.hover(x, y, x - lx, y - ly); lx = x; ly = y; }); on($('stage'), 'mouseleave', game.unhover);
  }
  if (+saved('cap') >= 1) V.cap = Math.min(2, +saved('cap')); game.loop.onSlow = function (c) { saved('cap', String(c)); };
  sound(saved('sound') === '1'); paintWords(); lay(); hero.reset(false); game.run_(true); document.body.setAttribute('data-ready', '1'); setTimeout(function () { var l = $('load'); if (l) l.parentNode.removeChild(l); }, 700); arrive();
  function arrive() { // the other pages can open a patch, a year, or the year half done
    var q = {}, p; location.search.slice(1).split('&').forEach(function (s) { s = s.split('='); q[s[0]] = decodeURIComponent(s[1] || ''); });
    if (q.patch && JOBS.indexOf(q.patch) >= 0) { game.single(q.patch); return; }
    if (q.go && old()) { resume(); return; }
    p = PLACES.indexOf(q.place); if (p >= 0 && rainOf(p, +q.year)) { pick.place = p; pick.year = +q.year; game.begin(p, +q.year); }
  }
  var late; on(window, 'resize', function () { clearTimeout(late); late = setTimeout(lay, 120); });
  // stop drawing when the quilt is out of sight
  on(window, 'scroll', function () { if (game.where() === 'hero') game.run_((window.pageYOffset || 0) < V.h); });
  if (!window.POCKET && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
}
export function tool() {
  window.quilt = game; if (document.readyState === 'complete') sign(); else on(window, 'load', sign); window.onerror = null; begin(); // from here on, only a failure of our own should show the sorry note
}
