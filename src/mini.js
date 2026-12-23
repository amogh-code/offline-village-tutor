// Small living pictures of the patches, for the start screen and the "How it works" page.
import { V, clamp } from './stage.js';
import { canvas, thread, run, box, seam, DYE } from './cloth.js';
import { needle } from './shapes.js';
import { SCENES, ready } from './scenes.js';
import { rng } from './rng.js';
import { t } from './words.js';

var K = ['ctx', 'K', 'ox', 'oy', 'z', 'd', 'now'];
export function onto(ctx, k, now, g) { // borrow the stage for another canvas
  var was = {}, i; for (i = 0; i < K.length; i++) was[K[i]] = V[K[i]];
  V.ctx = ctx; V.K = k; V.ox = V.oy = -1e5; V.z = 1; V.d = 1; V.now = now; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.save(); g(ctx, k); ctx.restore(); for (i = 0; i < K.length; i++) V[K[i]] = was[K[i]];
}
export function scene(name, job, more) {
  var D = { n: job ? job.n : {}, job: job, given: null, ans: job ? job.answer : 0, t: -1, keep: 1, good: false, help: false, helpAt: 0, year: { crop: 'rice' }, when: 0, at: -9, unit: '', words: { months: t('months') }, scene: name }; for (var k in more) D[k] = more[k]; return D;
}
var hem = null; export function edge() { return hem || (hem = run(box(26, 26, 948, 948, 10), 24, 14, rng(5), true)); }
export function Mini(cv, px, dpr, D, script) { this.cv = cv; this.px = px; this.k = px * dpr / 1000; this.D = D; this.script = script; cv.width = cv.height = Math.round(px * dpr); cv.style.width = cv.style.height = px + 'px'; this.x = cv.getContext('2d'); this.back = null; }
Mini.prototype.draw = function (now) {
  var m = this, D = m.D, sew = m.script ? m.script(D, now) || 0 : 0; D.when = now;
  onto(m.x, m.k, now, function (x, k) {
    if (!m.back) { m.back = canvas(1000 * k, 1000 * k); var b = m.back.getContext('2d'); b.scale(k, k); ready(D.scene, D); SCENES[D.scene].back(b, D, k); }
    x.drawImage(m.back, 0, 0, 1000, 1000); ready(D.scene, D); SCENES[D.scene].draw(D);
    var e = edge(), n = Math.floor(clamp(sew, 0, 1) * e.length / 4); thread(x, e, 'rgba(255,255,255,.8)', 8, n); if (n) thread(x, e, DYE.rani, 15, 0, n);
    if (sew > 0 && sew < 1) { x.save(); x.translate(e[n * 4 + 2] || 500, e[n * 4 + 3] || 26); x.rotate(-.7); needle(x, 300); x.restore(); }
  });
};
