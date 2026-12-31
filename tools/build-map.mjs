// Regenerates the compass map inside index.html.
// Usage: npm i d3-geo topojson-client world-atlas && node tools/build-map.mjs
// Projection: azimuthal, centred on Dubai. Bearings are true; distance is
// compressed (d^0.6) so the Gulf capitals don't collapse into one dot.
import { geoProjection, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(process.env.MAP_DEPS || import.meta.url);

const DUBAI = [55.27, 25.2], R = 300, C = 360, MAX_KM = 8000, EARTH = 6371, P = 0.6;
const rad = Math.PI / 180;
export const markets = [
  ['uae', 'UAE', 'Dubai', 55.27, 25.2, 'Asia/Dubai'],
  ['saudi', 'Saudi Arabia', 'Riyadh', 46.68, 24.71, 'Asia/Riyadh'],
  ['qatar', 'Qatar', 'Doha', 51.53, 25.29, 'Asia/Qatar'],
  ['kuwait', 'Kuwait', 'Kuwait City', 47.98, 29.38, 'Asia/Kuwait'],
  ['bahrain', 'Bahrain', 'Manama', 50.58, 26.22, 'Asia/Bahrain'],
  ['oman', 'Oman', 'Muscat', 58.41, 23.59, 'Asia/Muscat'],
  ['jordan', 'Jordan', 'Amman', 35.93, 31.95, 'Asia/Amman'],
  ['egypt', 'Egypt', 'Cairo', 31.24, 30.04, 'Africa/Cairo'],
  ['southafrica', 'South Africa', 'Johannesburg', 28.05, -26.2, 'Africa/Johannesburg'],
  ['kenya', 'Kenya', 'Nairobi', 36.82, -1.29, 'Africa/Nairobi'],
  ['nigeria', 'Nigeria', 'Lagos', 3.38, 6.52, 'Africa/Lagos'],
  ['morocco', 'Morocco', 'Casablanca', -7.59, 33.57, 'Africa/Casablanca'],
  ['ghana', 'Ghana', 'Accra', -0.19, 5.6, 'Africa/Accra'],
  ['ethiopia', 'Ethiopia', 'Addis Ababa', 38.75, 9.01, 'Africa/Addis_Ababa'],
  ['india', 'India', 'New Delhi', 77.21, 28.61, 'Asia/Kolkata'],
];
const radius = km => R * Math.pow(km / MAX_KM, P);
function polar(lon, lat) {
  const [a, b] = [DUBAI[1] * rad, lat * rad], d = (lon - DUBAI[0]) * rad;
  const c = Math.acos(Math.min(1, Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(d)));
  const t = Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d));
  return { km: c * EARTH, deg: (t / rad + 360) % 360 };
}
const raw = (x, y) => {
  const c = Math.acos(Math.max(-1, Math.min(1, Math.cos(x) * Math.cos(y))));
  const k = c < 1e-6 ? 0 : radius(c * EARTH) / Math.sin(c);
  return [k * Math.cos(y) * Math.sin(x), k * Math.sin(y)];
};
const proj = geoProjection(raw).scale(1).translate([C, C]).rotate([-DUBAI[0], -DUBAI[1]])
  .clipAngle(MAX_KM / EARTH / rad).precision(0.3);
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/land-50m.json')));
const land = feature(topo, topo.objects.land);
const path = geoPath(proj).digits(1);
// Drop specks: keep only sub-paths with a visible extent.
const d = path(land).split('M').filter(Boolean).filter(s => {
  const n = s.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
  return Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) > 7;
}).map(s => 'M' + s).join('');

let ticks = '';
for (let a = 0; a < 360; a += 5) {
  const long = a % 45 === 0, mid = a % 15 === 0, r1 = R + 9, r2 = R + (long ? 25 : mid ? 19 : 14);
  const s = Math.sin(a * rad), c = Math.cos(a * rad);
  ticks += `M${(C + r1 * s).toFixed(1)} ${(C - r1 * c).toFixed(1)}L${(C + r2 * s).toFixed(1)} ${(C - r2 * c).toFixed(1)}`;
}
const rings = [1000, 3000, 5000].map(km => `<circle cx="${C}" cy="${C}" r="${radius(km).toFixed(1)}"/>`).join('');
const ringLabels = [1000, 3000, 5000].map(km => `<text x="${(C + radius(km) * Math.sin(140 * rad)).toFixed(1)}" y="${(C - radius(km) * Math.cos(140 * rad)).toFixed(1)}">${km.toLocaleString('en-US')} km</text>`).join('');
const card = [['N', 0], ['E', 90], ['S', 180], ['W', 270]].map(([l, a]) =>
  `<text x="${(C + 341 * Math.sin(a * rad)).toFixed(0)}" y="${(C - 341 * Math.cos(a * rad)).toFixed(0)}">${l}</text>`).join('');
const data = markets.map(([id, name, city, lon, lat, tz]) => {
  const { km, deg } = polar(lon, lat), r = radius(km);
  return { id, name, city, tz, km: Math.round(km / 10) * 10, deg: Math.round(deg), x: +(C + r * Math.sin(deg * rad)).toFixed(1), y: +(C - r * Math.cos(deg * rad)).toFixed(1) };
});
data[0].km = 0; data[0].deg = 0;
const pts = data.slice(1).map(m => `<g class="pt" data-id="${m.id}"><circle class="hit" cx="${m.x}" cy="${m.y}" r="13"/><circle class="dot" cx="${m.x}" cy="${m.y}" r="4.5"/></g>`).join('');
const svg = `<svg class="compass" viewBox="0 0 720 720" role="img" aria-label="Compass map centred on Dubai, showing the direction of each market The B.A.R.I.N.G. covers">
<circle class="sea" cx="360" cy="360" r="${R}"/><path class="land" d="${d}"/><g class="rings">${rings}</g><g class="ring-labels">${ringLabels}</g>
<circle class="bezel" cx="360" cy="360" r="${R + 5}"/><path class="ticks" d="${ticks}"/><g class="card">${card}</g>
<g class="needle"><path d="M360 360L356.6 330L360 ${C - R}L363.4 330Z"/><path d="M360 ${C - R + 2}l-8 -19h16z"/></g>
<g class="pts">${pts}</g><path class="home" d="M360 340l4.6 8.9 9.5-3-3 9.5 8.9 4.6-8.9 4.6 3 9.5-9.5-3-4.6 8.9-4.6-8.9-9.5 3 3-9.5-8.9-4.6 8.9-4.6-3-9.5 9.5 3z"/>
<g class="tag"><rect rx="4" height="26" y="-13"/><text x="10" y="1"></text></g></svg>`;
const file = new URL('../index.html', import.meta.url);
let html = readFileSync(file, 'utf8');
html = html.replace(/<!--map-->[\s\S]*?<!--\/map-->/, () => `<!--map-->${svg}<!--/map-->`)
  .replace(/(<script type="application\/json" id="markets">)[\s\S]*?(<\/script>)/, (_, a, b) => a + JSON.stringify(data) + b);
writeFileSync(file, html);
console.table(data.map(({ name, city, km, deg }) => ({ name, city, km, deg })));
console.log('map bytes', svg.length);
