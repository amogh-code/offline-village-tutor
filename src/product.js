// Product: what is under the red cross, the twelve patches, the rain, and what you keep.
import * as snd from './sound.js';
import { V, Spring, clamp } from './stage.js';
import { canvas, box, DYE } from './cloth.js';
import { t, explain } from './words.js';
import { readMistake } from './wrong.js';
import { rainOf, PLACES } from './rain.js';
import { JOBS, makeJob } from './jobs.js';
import { SCENES } from './scenes.js';
import { rng } from './rng.js';
import { Mini, scene } from './mini.js';
import { $, each, on, make, fingers, toy, tell, toyAt, SG, years, rainTouch, pick, pocket, tuckIn, slide, DPR, FONT } from './parts.js';
import { page, show, inner } from './kit.js';
import { cloth, mark } from './home.js';

// ---- the red cross, stuck on with a few stitches ----
var P = { x: new Spring(0, 150, 11), y: new Spring(0, 150, 11), r: new Spring(0, 110, 9), lift: new Spring(0, 120, 12), off: 0, held: 0, vy: 0, at: 0, W: 0 };
function slip(cv, now, dt) {
  var x = cv.getContext('2d'), W = P.W, u = W / 440, i, live = 0;
  if (P.off === 1) { P.vy += 2400 * dt; P.y.v += P.vy * dt; P.r.v += 2.6 * dt; P.x.v += P.vx * dt; if (P.y.v > W * 1.6) P.off = 2; live = 1; if (V.calm) P.off = 2; }
  else if (!P.off) { [P.x, P.y, P.r, P.lift].forEach(function (s) { if (V.calm) { s.v = s.to; s.s = 0; } else s.step(dt); if (!s.still()) live = 1; }); }
  x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, W); x.scale(u, u);
  if (!P.paper) { P.paper = canvas(440 * DPR * u, 440 * DPR * u); var q = P.paper.getContext('2d'); q.scale(DPR * u, DPR * u); q.translate(220, 220); q.rotate(-.035); cloth(q, box(-190, -190, 380, 372, 16), '#F4EDDC', 7, { edge: '#C98F5E' }); }
  x.drawImage(P.paper, 0, 0, 440, 440); x.save(); x.translate(220, 220); x.rotate(-.035); x.fillStyle = '#262124'; x.font = '700 116px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  var see = P.off ? clamp((now - P.at - .25) / .5, 0, 1) : 0; if (P.off && see < 1) live = 1; if (V.calm && P.off) see = 1;
  // under the cross: the two digits that changed places
  if (see > 0) { [[92, -112], [92, -2]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 50, -1.57, -1.57 + 6.2832 * see); x.strokeStyle = DYE.rani; x.lineWidth = 9; x.lineCap = 'round'; if (x.setLineDash) x.setLineDash([17, 13]); x.stroke(); if (x.setLineDash) x.setLineDash([]); }); }
  x.fillText('5', 14, -76); x.fillText('2', 92, -76); x.fillText('−', -92, 34); x.fillText('2', 14, 34); x.fillText('7', 92, 34); x.fillRect(-140, 58, 290, 8); x.fillStyle = DYE.rani; x.fillText('3', 14, 164); x.fillText('5', 92, 164);
  if (P.off < 2) { var l = P.off ? 1 : P.lift.v; x.save(); x.translate(P.x.v / u + 52, P.y.v / u + 118); x.rotate(P.r.v); x.globalAlpha = .28 * l; x.fillStyle = '#180810'; x.beginPath(); x.ellipse ? x.ellipse(16 * l, 26 * l, 92, 74, 0, 0, 7) : x.arc(16 * l, 26 * l, 80, 0, 7); x.fill(); x.globalAlpha = 1; x.scale(1 + l * .07, 1 + l * .07); mark(x, 236, 56); x.restore(); }
  x.restore(); return live;
}
function peel(vx, vy) { if (P.off) return; P.off = 1; P.vx = vx || 60; P.vy = vy || -260; P.at = performance.now() / 1000; P.held = 0; snd.wake(); snd.rip(); after(); P.show.wake(); $('slip').style.cursor = 'default'; }
function after() { $('under').textContent = P.off ? explain(readMistake([['sub', 52, 27]], 35, []), {}) : ''; $('under').className = 'line big' + (P.off ? ' pop' : ''); }
function cross() {
  var cv = $('slip'), gx = 0, gy = 0, far = 0, on_ = function (x, y) { var u = P.W / 440; return !P.off && Math.abs(x - 268 * u) < 118 * u && Math.abs(y - 334 * u) < 118 * u; };
  fingers(cv, function (x, y) { P.held = P.grab = on_(x, y); gx = x; gy = y; far = 0; if (P.held) { snd.wake(); snd.press(); P.lift.to = 1; P.show.wake(); } }, function (x, y) { if (!P.held) return; far = Math.max(far, Math.abs(x - gx) + Math.abs(y - gy)); P.x.to = x - gx; P.y.to = y - gy; P.r.to = clamp((x - gx) / 300, -.6, .6); P.show.wake(); if (far > P.W * .34) peel((x - gx) * 1.4, Math.min(-120, (y - gy) * 1.6)); },
    function () { P.grab = 0; if (!P.held) return; P.held = 0; if (far < 9) { peel(); return; } P.x.to = P.y.to = P.r.to = P.lift.to = 0; P.show.wake(); }, function () { return P.grab; });
  on(cv, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); peel(); } });
  P.show = show(cv, function (now, dt) { return slip(cv, now, dt); }, 1); setTimeout(function () { if (!P.off && !P.held && !V.calm) { P.r.s = 2.2; P.y.s = -240; P.show.wake(); } }, 1400); // a corner stirs, to say it comes off
}

// ---- twelve patches, each one a door into the tool ----
var cells = [];
function twelve() {
  var box_ = $('twelve'), y = { rain: rainOf(pick.place, 1972), grain: 700, crop: 'millet', turn: 0, place: pick.place, year: 1972 }; box_.innerHTML = ''; cells = [];
  JOBS.forEach(function (n, i) {
    var a = make('a'), cv = make('canvas'), job = makeJob(n, [1, 2, 1, 2, 1, 1, 2, 2, 1, 2, 2, 2][i], rng(71 + i), y), D = scene(n, job, { year: y, unit: job.unit ? t(job.unit) : '' }), c = { a: a, t0: -99, D: D }; a.href = 'play.html?patch=' + n; a.appendChild(cv); a.appendChild(make('b', t('topics')[i])); a.appendChild(make('i', t('months')[i])); box_.appendChild(a);
    D.given = String(job.answer); D.good = true; var size = function () { c.m = new Mini(cv, Math.floor(a.clientWidth), DPR, D, function (D, now) { D.t = c.t0 < 0 ? 60 : now - c.t0; return 1; }); };
    size(); c.show = show(cv, function (now) { if (c.go) { c.go = 0; c.t0 = now; } c.m.draw(c.t0 < 0 ? 9 : now); if (c.t0 >= 0 && now - c.t0 > SCENES[n].dur(D) + 1.6) c.t0 = -99; return c.t0 >= 0; }, 1);
    c.play = function () { if (c.t0 < 0 && !V.calm) { c.go = 1; c.show.wake(); } }; on(a, 'mouseenter', function () { c.play(); snd.press(); }); on(a, 'focus', c.play); cells.push(c);
  });
}
var turn = -1; function nextCell() { // on a phone nothing hovers, so the patches take turns
  if (matchMedia('(hover:hover)').matches || V.calm) return; var r = $('twelve').getBoundingClientRect(); if (r.top > window.innerHeight * .8 || r.bottom < 80) return; if (turn >= 0 && cells[turn].t0 >= 0) return; turn = (turn + 5) % 12; cells[turn].play();
}

// ---- three screens ----
var at = 0, touched = 0; function turnTo(i) { at = i; each('#reel figure', function (f, k) { f.className = k === i ? 'on' : ''; f.getElementsByTagName('button')[0].setAttribute('aria-pressed', k === i); }); }

// ---- the finished quilt in the wind ----
var art = new Image(), F = { W: 0, H: 0 };
function flag(cv, now) {
  if (!art.src) { art.onload = function () { moveFlag(); }; art.src = 'shots/quilt.webp'; } if (!art.width || !art.complete) return; var x = cv.getContext('2d'), n = 44, i, w = F.W, h = F.H, sw = art.width / n; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, w, h);
  for (i = 0; i < n; i++) { var f = i / n, a = 9 * (.25 + f), y = V.calm ? 0 : Math.sin(now * 1.8 - f * 7) * a, s = V.calm ? 0 : Math.cos(now * 1.8 - f * 7); x.drawImage(art, i * sw, 0, sw, art.height, 8 + f * (w - 16), 14 + y, (w - 16) / n + .7, h - 32); x.fillStyle = s > 0 ? 'rgba(20,6,10,' + s * .13 + ')' : 'rgba(255,255,255,' + -s * .08 + ')'; x.fillRect(8 + f * (w - 16), 14 + y, (w - 16) / n + .7, h - 32); }
}
function moveFlag() { F.show.wake(); }
function aim() { $('sewyear').href = 'play.html?place=' + encodeURIComponent(PLACES[pick.place]) + '&year=' + pick.year; }

export function product() {
  page({
    words: function () { after(); toy(); if ($('twelve').firstChild) twelve(); },
    size: function () { var cv = $('slip'); P.W = Math.floor(cv.parentNode.clientWidth); cv.width = cv.height = P.W * DPR; cv.style.width = cv.style.height = P.W + 'px'; P.paper = null; if (P.show) P.show.wake(); years(); twelve(); F.W = Math.min(520, inner($('flag').parentNode)); F.H = Math.round(F.W * .78); $('flag').width = F.W * DPR; $('flag').height = F.H * DPR; $('flag').style.width = F.W + 'px'; $('flag').style.height = F.H + 'px'; if (F.show) F.show.wake(); }
  });
  cross(); setInterval(nextCell, 700); F.show = show($('flag'), function (now) { flag($('flag'), now); });
  ['sub', 'add', 'mul', 'div'].forEach(function (o) { var b = make('button', SG[o]); b.setAttribute('aria-pressed', o === toyAt.op); b.setAttribute('data-touch', ''); on(b, 'click', function () { snd.wake(); snd.press(); toyAt.op = o; toyAt.i = 0; each('#ops button', function (e) { e.setAttribute('aria-pressed', e === b); }); toy(); }); $('ops').appendChild(b); });
  on($('tv'), 'keydown', function (e) { if (e.key === 'Enter') tell(); }); var wait; on($('tv'), 'input', function () { clearTimeout(wait); wait = setTimeout(tell, 900); });
  rainTouch(); years(); on($('sewyear'), 'mousedown', aim); on($('sewyear'), 'touchstart', aim); on($('sewyear'), 'focus', aim); on($('sewyear'), 'click', aim);
  on($('file'), 'click', function () { tuckIn(1); snd.wake(); snd.good(); }); on($('phone'), 'click', function () { tuckIn(slide.to ? 0 : 1); snd.wake(); snd.swish(); }); requestAnimationFrame(pocket);
  each('#reel figure', function (f, i) { on(f, 'mouseenter', function () { touched = 1; turnTo(i); }); on(f.getElementsByTagName('button')[0], 'click', function () { touched = 1; turnTo(i); }); on(f.getElementsByTagName('button')[0], 'focus', function () { touched = 1; turnTo(i); }); }); turnTo(0);
  setInterval(function () { var r = $('reel').getBoundingClientRect(); if (!touched && !V.calm && r.top < window.innerHeight * .6 && r.bottom > 200) turnTo((at + 1) % 3); }, 3200);
}
