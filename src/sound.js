// Small sounds made on the spot: a plucked string, a stitch, a drop of water. No files.
var ac = null, main = null, quiet = false;
export function wake() {
  if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); } catch (e) { return; } main = ac.createGain(); main.gain.value = quiet ? 0 : .5; main.connect(ac.destination); }
  if (ac.state === 'suspended' && ac.resume) ac.resume();
}
export function mute(q) { quiet = q; if (main) main.gain.value = q ? 0 : .5; }
export function muted() { return quiet; }
var noise = null;
function hiss() { if (noise) return noise; var n = ac.sampleRate * .5 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return noise = b; }
function env(g, t, a, v, d) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
function tone(f, at, v, d, kind, slide) {
  if (!ac || quiet) return; var t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain();
  o.type = kind || 'triangle'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); env(g, t, .004, v, d); o.connect(g); g.connect(main); o.start(t); o.stop(t + d + .1);
}
function puff(at, v, d, f, q) { if (!ac || quiet) return; var t = ac.currentTime + (at || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 1; env(g, t, .003, v, d); s.connect(b); b.connect(g); g.connect(main); s.start(t); s.stop(t + d + .1); }
var SA = 196, RAGA = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3, 10 / 3, 4]; // Bhoopali: five notes that never clash
export function pluck(n, at, v) { var f = SA * RAGA[Math.max(0, Math.min(10, n))]; tone(f, at, (v || .3), .9, 'triangle'); tone(f * 2.01, at, (v || .3) * .35, .45, 'sine'); tone(f * 3, at, (v || .3) * .12, .2, 'square'); }
export function stitch() { puff(0, .16, .03, 3200, 2); tone(900, 0, .03, .03, 'square'); }
export function press() { puff(0, .25, .04, 900, 1); tone(180, 0, .16, .07, 'sine', 120); }
export function plop(i) { tone(420 + (i % 5) * 60, 0, .1, .09, 'sine', 220); }
export function clink(i) { tone(1800 + (i % 4) * 190, 0, .07, .16, 'sine'); tone(2790 + (i % 4) * 190, 0, .035, .1, 'sine'); }
export function good() { [0, 2, 3, 5].forEach(function (n, i) { pluck(n, i * .09, .3); }); }
export function finish() { [0, 2, 3, 5, 7, 8, 10].forEach(function (n, i) { pluck(n, i * .1, .28); }); }
export function off() { tone(196, 0, .2, .3, 'triangle', 147); tone(147, .16, .2, .4, 'triangle', 110); }
export function rip() { for (var i = 0; i < 7; i++) puff(i * .045, .2, .03, 2600 - i * 200, 2); }
export function swish() { puff(0, .16, .4, 700, .7); }
// A phone may have a voice for the language. If it does, it can read the question out.
export function voiceFor(tag) { if (!window.speechSynthesis) return null; var v = speechSynthesis.getVoices(), i, two = tag.slice(0, 2); for (i = 0; i < v.length; i++) if (v[i].lang.replace('_', '-') === tag) return v[i]; for (i = 0; i < v.length; i++) if (v[i].lang.slice(0, 2) === two) return v[i]; return null; }
export function say(text, tag) { var v = voiceFor(tag); if (!v) return false; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text.replace(/−/g, ' minus ')); u.voice = v; u.lang = v.lang; u.rate = .9; speechSynthesis.speak(u); return true; }
export function hush() { if (window.speechSynthesis) speechSynthesis.cancel(); }
