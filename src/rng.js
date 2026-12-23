// A small seeded random source, so the same year always sews the same quilt.
export function rng(seed) {
  var s = (seed | 0) || 1;
  function next() {
    s = (s + 0x6D2B79F5) | 0;
    var t = Math.imul ? Math.imul(s ^ (s >>> 15), 1 | s) : mul(s ^ (s >>> 15), 1 | s);
    t = (t + (Math.imul ? Math.imul(t ^ (t >>> 7), 61 | t) : mul(t ^ (t >>> 7), 61 | t))) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  next.int = function (a, b) { return a + Math.floor(next() * (b - a + 1)); };
  next.pick = function (list) { return list[Math.floor(next() * list.length)]; };
  next.span = function (a, b) { return a + next() * (b - a); };
  return next;
}
function mul(a, b) {
  var ah = (a >>> 16) & 65535, al = a & 65535, bh = (b >>> 16) & 65535, bl = b & 65535;
  return (al * bl + (((ah * bl + al * bh) << 16) >>> 0)) | 0;
}
