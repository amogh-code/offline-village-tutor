// Home: one sentence, one living patch, one guess.
import * as snd from './sound.js';
import { V, Spring, clamp, put, pop } from './stage.js';
import { canvas, piece, thread, run, box, DYE } from './cloth.js';
import { C } from './scenes.js';
import { t, lang } from './words.js';
import { Mini, scene, onto } from './mini.js';
import { $, each, on, act, FIELD, ROWS, DPR, FONT } from './parts.js';
import { page, show, inner } from './kit.js';
import { limited } from './unpick.js';

// One round: 15 is typed, the goat walks out, it is unpicked, 20 is typed, the patch is sewn.
var ROUND = 13.2;
function story(D, now) {
  var c = V.calm ? 10.4 : now % ROUND, line = $('typed'), step = c < 1.7 ? 0 : c < 6.6 ? 1 : 2, text = c < .5 || c > 6.2 && c < 7 ? '' : c < 6.2 ? (c < .8 ? '1' : '15') : c < 7.4 ? '2' : '20';
  if (story.text !== text) { story.text = text; line.innerHTML = text || '<i></i>'; line.className = c > 6.4 ? 'yes' : ''; } if (story.step !== step) { story.step = step; each('#say3 li', function (l, i) { l.className = i === step ? 'on' : ''; }); }
  if (c < 6.6) act(D, c, 1.7, '15', 6.5); else act(D, c - 6.6, 1.5, '20', 99); return clamp((c - 10.6) / 1.6, 0, 1);
}
var hero, guess = { step: 0, up: [], at: -9, n: 0, live: 0 };

// A hundred cloth children. The ones who got it right put their hands up.
function crowd100(cv, now) {
  var x = cv.getContext('2d'), k = cv.width / guess.w, cols = guess.cols, i, s = guess.w / cols, m = s / 118, moving = 0;
  onto(x, k * m, now, function (c) {
    c.clearRect(0, 0, guess.w / m, guess.h / m);
    for (i = 0; i < 100; i++) { var u = now - guess.at - (i * 37 % 100) * .011, up = i * 61 % 100 < guess.n, p = guess.n ? clamp(u * 5, 0, 1) : 0, q = up ? pop(Math.max(0, u)) : p; if (guess.n && u < 1.4) moving = 1; var X = (i % cols + .5) * 118, Y = (Math.floor(i / cols) + 1) * guess.row / m - 6;
      put(C.who(i * 7, up && p > .4 ? 1 : p > .6 && !up ? -.2 : .5, up && p > .4 ? C.UP : null), X, Y - (up ? Math.abs(q - 1) * 20 + q * 7 : 0), .82, 0, 1, up || !guess.n ? 1 : 1 - .62 * p); }
  }); return moving;
}
function snug(live) { // three lines of title make the picture smaller, never the button lower
  if (window.innerWidth > 999) return; var low = (window.innerWidth < 700 ? document.querySelector('.begin') : $('say3')).getBoundingClientRect().bottom + window.pageYOffset - window.innerHeight + 82; if (low > 0) live.style.width = Math.max(120, live.offsetWidth - low) + 'px';
}
function sizeCrowd() { var cv = $('hundred'), W = inner(cv.parentNode), big = window.innerWidth >= 700; guess.w = Math.min(W, 1060); guess.cols = big ? 20 : 10; guess.row = guess.w / guess.cols * 1.36; guess.h = Math.ceil(100 / guess.cols) * guess.row + 8; cv.width = guess.w * DPR; cv.height = guess.h * DPR; cv.style.width = guess.w + 'px'; cv.style.height = guess.h + 'px'; }
function ask(n) { guess.n = n; guess.at = V.calm ? -99 : performance.now() / 1000; guess.show.wake(); snd.wake(); for (var i = 0; i < 6; i++) snd.pluck(i, i * .1, .2); }
function talk() { $('told').textContent = guess.step === 1 ? t('guessA') : guess.step === 2 ? t('guessB') : ''; $('picks').hidden = guess.step > 0; $('other').hidden = guess.step !== 1; $('taken').hidden = guess.step !== 2; $('from').hidden = !guess.step; }

// Three doors, each a small live drawing.
function door(cv, i) {
  var x = cv.getContext('2d'), px = Math.round(inner(cv.parentNode) * (window.innerWidth < 700 ? .46 : 1)), h = Math.round(px * .78), lift = new Spring(0, 130, 9), a = cv.parentNode, D = scene('sow', ROWS); cv.width = px * DPR; cv.height = h * DPR; cv.style.width = px + 'px'; cv.style.height = h + 'px';
  var s = show(cv, function (now, dt) { lift.step(V.calm ? 9 : dt); if (V.calm) lift.v = lift.to; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, px, h); [cross, slate, under][i](x, px, h, lift.v, now, D); return !lift.still(); }, 1);
  if (!a.wired) { a.wired = 1; var hi = function () { a.lift.to = 1; a.s.wake(); }, lo = function () { a.lift.to = 0; a.s.wake(); }; on(a, 'mouseenter', hi); on(a, 'mouseleave', lo); on(a, 'focus', hi); on(a, 'blur', lo); on(a, 'touchstart', hi); on(a, 'touchend', lo); on(a, 'touchcancel', lo); } a.lift = lift; a.s = s;
}
export function cloth(x, pts, c, w, o) { o = o || {}; o.w = w; piece(x, pts, c, o, DPR); }
export function mark(x, px, w) { // the red cross, two strips of cloth
  [.785, -.785].forEach(function (r) { x.save(); x.rotate(r); cloth(x, box(-px / 2, -w / 2, px, w, w * .2), '#C4272F', Math.max(2.2, px * .03), { edge: 'rgba(255,255,255,.7)' }); x.restore(); });
}
function cross(x, w, h, u) { // the cross lifts off the wrong answer
  x.save(); x.translate(w / 2, h * .5); x.rotate(-.05); cloth(x, box(-w * .38, -h * .27, w * .76, h * .54, 10), '#F4EDDC', w * .012, { edge: '#C98F5E' }); x.fillStyle = '#262124'; x.font = '700 ' + w * .13 + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('52 − 27 =', -w * .1, h * .02); x.fillStyle = '#DB1F78'; x.fillText('35', w * .265, h * .02); x.translate(w * .26 + u * w * .09, -u * h * .24); x.rotate(u * .5); mark(x, h * .42, h * .1); x.restore();
}
function slate(x, w, h, u, now) { // one child with coins, one with a slate, coming together
  onto(x, w * DPR / 640, now, function () { put(C.who(1, 1, C.UP), 190 + u * 46, 440, 1.5); put(C.who(3, 1, C.UP), 450 - u * 46, 440, 1.5); }); x.setTransform(w * DPR / 640, 0, 0, w * DPR / 640, 0, 0);
  x.save(); x.translate(90 + u * 46, 150); for (var i = 0; i < 3; i++) { x.beginPath(); x.arc(i * 40 - 20, -i * 10, 25, 0, 7); x.fillStyle = '#C98F5E'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#7A4C30'; x.stroke(); x.fillStyle = '#4A2B1C'; x.font = '700 28px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('₹', i * 40 - 20, -i * 10 + 3); } x.restore();
  x.save(); x.translate(540 - u * 46, 130); x.rotate(.08); cloth(x, box(-62, -46, 124, 92, 8), '#2B3A36', 5, { edge: '#D9A860' }); x.fillStyle = '#F4EDDC'; x.font = '700 40px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('7 × 8', 0, 4); x.restore();
}
function under(x, w, h, u, now, D) { // the patch, half unpicked
  var s = Math.min(w, h) * .96, c = canvas(s * DPR, s * DPR), k = s * DPR / 1000, q = c.getContext('2d'), L = limited(q); D.given = '12'; D.good = true; D.t = 9; L.max = Math.round(240 - 150 * clamp(u, 0, 1));
  new Mini(canvas(4, 4), 4, 1, D); onto(q, k, 9, function (z) { parts(z, D, k); }); x.save(); x.translate((w - s) / 2, (h - s) / 2); x.drawImage(c, 0, 0, s, s); x.restore();
}
import { SCENES, ready } from './scenes.js';
export function parts(x, D, k) { ready(D.scene, D); SCENES[D.scene].back(x, D, k); SCENES[D.scene].draw(D); }

export function home() {
  hero = null; page({
    words: talk,
    size: function () { var cv = $('live'); cv.parentNode.parentNode.style.width = ''; cv.style.width = '100%'; cv.style.height = cv.parentNode.clientWidth + 'px'; snug(cv.parentNode.parentNode); var px = Math.floor(cv.parentNode.clientWidth); hero = new Mini(cv, px, DPR, scene('fence', FIELD), story); story.text = story.step = null; sizeCrowd(); if (guess.show) guess.show.wake(); each('.door canvas', function (c, i) { if (c.parentNode.s) c.parentNode.s.draw = function () { return 0; }; door(c, i); }); }
  });
  show($('live'), function (now) { hero.draw(now); });
  guess.show = show($('hundred'), function (now) { return crowd100($('hundred'), now); }, 1);
  each('#picks button', function (b) { on(b, 'click', function () { guess.step = 1; b.className += ' mine'; talk(); ask(85); $('told').className = 'big'; $('mine').textContent = b.textContent; }); });
  on($('other'), 'click', function () { guess.step = 2; talk(); ask(10); }); talk();
}
