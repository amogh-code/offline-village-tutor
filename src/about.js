// About: the usual way beside ours, why it exists, and the parts that are still chalk.
import * as snd from './sound.js';
import { V, Spring, clamp, put, pop, sprite, ease } from './stage.js';
import { canvas, box, thread, run, smooth, piece, DYE } from './cloth.js';
import { C } from './scenes.js';
import { chalk } from './hero.js';
import { t } from './words.js';
import { Mini, scene, onto } from './mini.js';
import { $, each, on, act, FIELD, DPR, FONT } from './parts.js';
import { page, show, inner } from './kit.js';
import { cloth, mark } from './home.js';

var ROUND = 7.6, field, S = 0, board = null;
var SUMS = ['6 + 4 + 6 + 4 = 15', '7 × 8 = 54', '52 − 27 = 35'];
function slate(cv, now) { // a cross, and on to the next one
  var x = cv.getContext('2d'), u = S / 440, c = V.calm ? 3 : now % ROUND, n = V.calm ? 0 : Math.floor(now / ROUND * 3) % 3, d = V.calm ? 3 : now % (ROUND / 3);
  if (!board) { board = canvas(S * DPR, S * DPR); var q = board.getContext('2d'); q.scale(DPR * u, DPR * u); cloth(q, box(6, 6, 428, 428, 14), '#B98B3C', 7, { edge: '#7A4C30' }); cloth(q, box(38, 38, 364, 364, 6), '#24332F', 5, { edge: 'rgba(255,255,255,.18)' }); }
  x.setTransform(DPR * u, 0, 0, DPR * u, 0, 0); x.clearRect(0, 0, 440, 440); x.drawImage(board, 0, 0, 440, 440); x.save(); x.beginPath(); x.rect(42, 42, 356, 356); x.clip();
  var s = V.calm ? 0 : clamp(1 - d / .35, 0, 1); x.fillStyle = '#F4EDDC'; x.font = '700 ' + (n ? 54 : 40) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(SUMS[n], 220 + ease(s) * 400, 172); if (!V.calm && d > ROUND / 3 - .3) { x.fillStyle = '#24332F'; x.fillRect(44, 120, (d - ROUND / 3 + .3) / .3 * 352, 230); }
  var p = pop(d - .8); if (p > 0 && (V.calm || d < ROUND / 3 - .3)) { x.save(); x.translate(220, 268); x.scale(p, p); x.rotate(-.1); mark(x, 134, 32); x.restore(); } x.restore();
}
function ours(D, now) { var c = V.calm ? 5.2 : now % ROUND; act(D, c, .8, '15', ROUND); return 0; }

// ---- of every hundred: a stitch for each child, bright when they got it right ----
var B = { W: 0, H: 0, at: 0 };
function halves(cv, now) {
  var x = cv.getContext('2d'), W = B.W, big = W > 640, L = big ? 330 : 0, R = big ? 96 : 66, gap = (W - L - R) / 100, h = big ? 34 : 26, y = 10, p = V.calm ? 1 : clamp((now - B.at) / 1.6, 0, 1), rows = [['whyM', 85, 10], ['whyP', 45, 59]];
  if (!B.at) { B.at = now; p = V.calm ? 1 : 0; } x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, B.H);
  rows.forEach(function (r) {
    x.fillStyle = '#F2B71F'; x.font = '700 ' + (big ? 32 : 25) + 'px ' + FONT; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(t(r[0]), 0, y + 30); y += big ? 52 : 44;
    [r[1], r[2]].forEach(function (n, k) {
      var off = [], up = [], i, col = k ? '#A9C1EA' : '#F2B71F'; x.font = '700 ' + (big ? 21 : 18) + 'px ' + FONT; x.fillStyle = '#F4EDDC'; if (big) { x.textAlign = 'left'; x.fillText(t(k ? 'whyC' : 'whyW'), 0, y + h * .7); } else { x.textAlign = 'left'; x.fillText(t(k ? 'whyC' : 'whyW'), 0, y + 14); y += 23; }
      for (i = 0; i < 100; i++) (i < n * ease(p) ? up : off).push(L + (i + .5) * gap, y + 3, L + (i + .5) * gap, y + h - 5);
      x.beginPath(); for (i = 0; i < off.length; i += 4) { x.moveTo(off[i], off[i + 1]); x.lineTo(off[i + 2], off[i + 3]); } x.strokeStyle = 'rgba(244,237,220,.22)'; x.lineWidth = Math.max(1.4, gap * .3); x.lineCap = 'round'; x.stroke();
      if (up.length) thread(x, up, col, Math.max(2, gap * .52)); x.fillStyle = col; x.font = '700 ' + (big ? 44 : 32) + 'px ' + FONT; x.textAlign = 'right'; x.fillText(Math.round(n * ease(p)), W - 4, y + h * .86); y += h + (big ? 14 : 12);
    }); y += big ? 26 : 18;
  }); B.need = y; return p < 1;
}

// ---- what is still chalk ----
function hole(cv, i) {
  var W = inner(cv.parentNode), H = Math.round(W * .62), lift = new Spring(0, 120, 7), a = cv.parentNode, k; W = Math.min(W, 340); H = Math.round(W * .62); cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; k = W / 500;
  var s = show(cv, function (now, dt) {
    if (V.calm) { lift.v = lift.to = 0; } else lift.step(dt); onto(cv.getContext('2d'), k * DPR, now, function (x) {
      x.clearRect(0, 0, 500, 310); var e = run(box(10, 10, 480, 290, 16), 19, 13, null, true); x.beginPath(); for (var j = 0; j < e.length; j += 4) { x.moveTo(e[j], e[j + 1]); x.lineTo(e[j + 2], e[j + 3]); } x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 5; x.lineCap = 'round'; x.stroke();
      var g = [function () { [120, 250, 380].forEach(function (X, q) { put(chalk(C.who(q * 2 + 1, .5)), X, 284, .98, lift.v * .05 * (q - 1)); }); }, function () { word('अ ಅ', 150); }, function () { word('10/10', 118); },
        function () { put(chalk(C.goat('#F4EDDC', 0)), 150, 270, 1.25, lift.v * .05); put(chalk(C.goat('#F4EDDC', 0)), 350, 270, 1, -lift.v * .05); }, function () { for (var q = 0; q < 5; q++) put(chalk(C.sprout(150 + q % 2 * 30, 1, '#7FB069', q % 2)), 90 + q * 80, 278, 1.05, lift.v * .06 * (q - 2)); }, function () { put(chalk(phone()), 250, 286, 1, lift.v * .08); x.save(); x.translate(250, 286); x.rotate(lift.v * .08); x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = 5; if (x.setLineDash) x.setLineDash([13, 8]); x.strokeRect(-52, -226, 104, 160); x.beginPath(); x.arc(0, -36, 12, 0, 7); x.stroke(); if (x.setLineDash) x.setLineDash([]); x.restore(); }][i];
      g(); function word(w, px) { x.save(); x.translate(250, 168); x.rotate(lift.v * .05); x.font = '700 ' + px + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 6; x.lineJoin = 'round'; if (x.setLineDash) x.setLineDash([15, 9]); x.strokeStyle = 'rgba(255,255,255,.92)'; x.strokeText(w, 0, 0); if (x.setLineDash) x.setLineDash([]); x.restore(); }
    }); return !V.calm && !lift.still();
  }, 1);
  a.tug = function () { lift.s += 9; s.wake(); }; if (!a.wired) { a.wired = 1; on(a, 'mouseenter', function () { a.tug(); }); on(a, 'click', function () { a.tug(); snd.wake(); snd.stitch(); }); } if (cv.show) cv.show.draw = function () { return 0; }; cv.show = s;
}
function phone() { return sprite('aphone', 190, 270, 95, 262, function (x, k) { piece(x, box(-72, -256, 144, 250, 18), '#262124', { w: 5, edge: 0 }, k); piece(x, box(-58, -230, 116, 176, 6), '#F2B71F', { w: 3, edge: 0 }, k); piece(x, smooth([-14, -30, 0, -44, 14, -30, 0, -18], true), '#5B6675', { w: 2, edge: 0 }, k); }); }

export function about() {
  page({ words: function () { if (B.show) B.show.wake(); }, size: function () {
    var two = document.querySelector('.two figure'); S = Math.floor(two.clientWidth); board = null; var a = $('slate'); a.width = a.height = S * DPR; a.style.width = a.style.height = S + 'px'; field = new Mini($('field'), S, DPR, scene('fence', FIELD), ours);
    var cv = $('halves'); B.W = Math.min(980, inner(cv.parentNode)); B.H = B.W > 640 ? 372 : 404; cv.width = B.W * DPR; cv.height = B.H * DPR; cv.style.width = B.W + 'px'; cv.style.height = B.H + 'px'; if (B.show) B.show.wake(); each('#holes canvas', hole);
  } });
  show($('slate'), function (now) { slate($('slate'), now); }); show($('field'), function (now) { field.draw(now); }); B.show = show($('halves'), function (now) { return halves($('halves'), now); }, 1);
}
