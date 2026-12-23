// 117 real years of rain in 36 parts of India, unpacked on demand.
import { ABC, RAIN } from './rain-data.js';
export var FIRST = 1901, LAST = 2017;
export var PLACES = RAIN.map(function (r) { return r[0]; });
// Twelve whole numbers of millimetres, January first, or null when a month is missing.
export function rainOf(place, year) {
  var s = RAIN[place][1], at = (year - FIRST) * 24, out = [], n = ABC.length;
  if (at < 0 || s.charAt(at) === ' ' || at + 24 > s.length) return null;
  for (var i = 0; i < 12; i++) out.push(ABC.indexOf(s.charAt(at + i * 2)) * n + ABC.indexOf(s.charAt(at + i * 2 + 1)));
  return out;
}
export function monsoon(m) { return m[5] + m[6] + m[7] + m[8]; }
var usual = {};
export function normal(place) { // the average year
  if (usual[place]) return usual[place];
  var t = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], n = 0;
  for (var y = FIRST; y <= LAST; y++) { var r = rainOf(place, y); if (r) { n++; for (var i = 0; i < 12; i++) t[i] += r[i]; } }
  return (usual[place] = t.map(function (v) { return v / n; }));
}
