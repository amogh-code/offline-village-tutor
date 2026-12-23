// What the rain does to a field. Monthly water balance after FAO Irrigation and
// Drainage papers 33 and 56: a crop short of water loses yield in proportion.
//   yield = 1 - Ky * (1 - water used / water wanted)
var DAYS = [30, 31, 31, 30, 31], ET0 = [6.4, 5.0, 4.6, 4.7, 4.6]; // June to October, mm a day, typical of inland India
export var CROPS = {
  rice:   { kc: [.55, 1.1, 1.2, 1.1, .5], ky: 1.1, extra: 2.6, full: 2600, soil: 90 },  // extra: water that soaks away under a flooded field
  millet: { kc: [.35, .95, 1.0, .35, 0], ky: .9, extra: 0, full: 1500, soil: 120, drown: 380 },
  peanut: { kc: [.35, .8, 1.1, .85, .3], ky: .7, extra: 0, full: 1700, soil: 110, drown: 520 }
};
export function grow(crop, year) { // year: 12 months of rain, January first
  var c = CROPS[crop], store = Math.min(c.soil * .3, (year[4] || 0) * .3), used = 0, want = 0, wet = 0;
  for (var i = 0; i < 5; i++) {
    var p = year[5 + i], pe = p <= 250 ? p * (125 - .2 * p) / 125 : 125 + .1 * p; // rain that stays in the soil (USDA method)
    if (c.extra) pe = Math.min(p, pe * 1.6);                                       // bunds hold water on a rice field
    var w = (c.kc[i] * ET0[i] + (c.kc[i] ? c.extra : 0)) * DAYS[i], have = store + pe, u = Math.min(w, have);
    used += u; want += w; store = Math.min(c.soil, have - u);
    if (c.drown && c.kc[i] > .5) wet += Math.max(0, p - c.drown) / c.drown;
  }
  return Math.max(.03, (1 - c.ky * (1 - used / want)) * (1 - Math.min(.45, wet * .5)));
}
