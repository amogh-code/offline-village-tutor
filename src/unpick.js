// Counts every shape drawn on a canvas, and can stop after any one of them.
export function limited(ctx) {
  var s = { n: 0, max: 1e9 }; ['fill', 'stroke', 'fillRect', 'strokeRect', 'drawImage', 'fillText', 'strokeText'].forEach(function (f) { var was = ctx[f]; ctx[f] = function () { if (s.n++ < s.max) return was.apply(ctx, arguments); }; }); return s;
}
