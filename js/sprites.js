// Tekenwerk. Alles wordt met simpele isometrische blokken getekend; 1 tegel = 64x32 beeldpunten.
const TW = 32, TH = 16;
const iso = (x, y, z = 0) => [(x - y) * TW, (x + y) * TH - z * TW];
function tint(hex, f) {
  const v = parseInt(hex.slice(1), 16), c = [v >> 16, v >> 8 & 255, v & 255].map((a) => Math.round(f > 1 ? a + (255 - a) * (f - 1) : a * f));
  return `rgb(${c})`;
}
let g; // huidige tekencontext
function vlak(p, c) { g.beginPath(); p.forEach((q, i) => { const s = iso(...q); i ? g.lineTo(...s) : g.moveTo(...s); }); g.closePath(); g.fillStyle = c; g.fill(); }
const vloer = (x, y, w, d, c, z = 0) => vlak([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], c);
const voor = (y, x0, x1, z0, z1, c) => vlak([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], c); // linkerkant in beeld
const zij = (x, y0, y1, z0, z1, c) => vlak([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], c); // rechterkant in beeld
function blok(x, y, z, w, d, h, c) { vloer(x, y, w, d, tint(c, 1.18), z + h); voor(y + d, x, x + w, z, z + h, c); zij(x + w, y, y + d, z, z + h, tint(c, .78)); }
function dak(x, y, z, w, d, h, c, muur) { // nok langs x
  const e = .12;
  vlak([[x + w, y, z], [x + w, y + d, z], [x + w, y + d / 2, z + h]], tint(muur, .78));
  vlak([[x - e, y - e, z], [x + w + e, y - e, z], [x + w + e, y + d / 2, z + h], [x - e, y + d / 2, z + h]], tint(c, .7));
  vlak([[x - e, y + d + e, z - .06], [x + w + e, y + d + e, z - .06], [x + w + e, y + d / 2, z + h], [x - e, y + d / 2, z + h]], c);
  g.lineWidth = 1; g.strokeStyle = tint(c, .84);
  for (let i = 1; i < 5; i++) { const t = i / 5, yy = y + d + e - (d / 2 + e) * t, zz = z - .06 + (h + .06) * t; lijn([x - e, yy, zz], [x + w + e, yy, zz]); }
}
function dakY(x, y, z, w, d, h, c, muur) { // nok langs y
  const e = .12;
  vlak([[x, y + d, z], [x + w, y + d, z], [x + w / 2, y + d, z + h]], muur);
  vlak([[x - e, y - e, z], [x - e, y + d + e, z], [x + w / 2, y + d + e, z + h], [x + w / 2, y - e, z + h]], tint(c, 1.1));
  vlak([[x + w + e, y - e, z - .06], [x + w + e, y + d + e, z - .06], [x + w / 2, y + d + e, z + h], [x + w / 2, y - e, z + h]], tint(c, .82));
}
function lijn(a, b) { g.beginPath(); g.moveTo(...iso(...a)); g.lineTo(...iso(...b)); g.stroke(); }
function bol(x, y, z, r, c) { const [a, b] = iso(x, y, z); g.fillStyle = tint(c, .82); g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(a - r * .15, b - r * .18, r * .82, 0, 7); g.fill(); g.fillStyle = tint(c, 1.2); g.beginPath(); g.arc(a - r * .3, b - r * .38, r * .42, 0, 7); g.fill(); }
function schaduw(x, y, r) { const [a, b] = iso(x, y); g.fillStyle = 'rgba(20,45,20,.22)'; g.beginPath(); g.ellipse(a, b, r, r / 2, 0, 0, 7); g.fill(); }
function raamV(y, x, z, w = .34, h = .36) { voor(y, x - .04, x + w + .04, z - .04, z + h + .04, '#fffaf0'); voor(y, x, x + w, z, z + h, '#7fc4dd'); voor(y, x, x + w / 2, z + h / 2, z + h, '#bfe6f0'); }
function raamZ(x, y, z, w = .34, h = .36) { zij(x, y - .04, y + w + .04, z - .04, z + h + .04, '#e6dfd0'); zij(x, y, y + w, z, z + h, '#5ea3bd'); }
function deurV(y, x, c, w = .36, h = .66) { voor(y, x - .05, x + w + .05, 0, h + .05, '#fffaf0'); voor(y, x, x + w, 0, h, c); }
function schrift(y, x, z, t, c, px) { const [a, b] = iso(x, y, z); g.save(); g.transform(1, .5, 0, 1, a, b); g.fillStyle = c; g.font = `${px}px "Lilita One",sans-serif`; g.fillText(t, 0, 0); g.restore(); }
function voegen(y, x0, x1, z1, c) { g.strokeStyle = c; g.lineWidth = .7; for (let z = .15; z < z1; z += .15) lijn([x0, y, z], [x1, y, z]); }
function voegZ(x, y0, y1, z1, c) { g.strokeStyle = c; g.lineWidth = .7; for (let z = .15; z < z1; z += .15) lijn([x, y0, z], [x, y1, z]); }
function varken(x, y, s) { const [a, b] = iso(x, y); g.save(); g.translate(a, b); g.scale(s, s); schaduwtje(10); g.fillStyle = '#d9808f'; g.fillRect(-6, -4, 2.5, 4); g.fillRect(3, -4, 2.5, 4); g.fillStyle = '#f2a3b0'; g.beginPath(); g.ellipse(0, -8, 9, 6, 0, 0, 7); g.fill(); g.beginPath(); g.arc(-8, -9, 4.6, 0, 7); g.fill(); g.fillStyle = '#d9808f'; g.beginPath(); g.ellipse(-11.5, -8.5, 2, 2.4, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-8, -13); g.lineTo(-4.5, -15); g.lineTo(-4.5, -11); g.fill(); g.fillStyle = '#3a2226'; g.fillRect(-9.6, -11, 1.4, 1.4); g.restore(); }
function schaduwtje(r) { g.fillStyle = 'rgba(20,45,20,.2)'; g.beginPath(); g.ellipse(0, 0, r, r / 2.4, 0, 0, 7); g.fill(); }
function kussenBank(x, y, w, d, c, rug = 1) { blok(x, y, 0, w, d, .32, tintH(c, .85)); if (rug) blok(x, y, .3, w, .24, .5, c); }
const tintH = (c, f) => { const m = tint(c, f).match(/\d+/g).map(Number); return '#' + m.map((v) => v.toString(16).padStart(2, '0')).join(''); };
function steentjes(a, b, c) { vloer(0, 0, 1, 1, a); g.strokeStyle = b; g.lineWidth = .8; for (let i = 1; i < 5; i++) { lijn([0, i / 5, 0], [1, i / 5, 0]); for (let k = 0; k < 3; k++) { const o = (k + (i % 2) / 2) / 3; lijn([o, (i - 1) / 5, 0], [o, i / 5, 0]); } } if (c) vloer(.34, .4, .32, .2, c); }

const TEKEN = {
  akker(v) {
    vloer(.03, .03, .94, .94, '#7a5232'); for (let i = 0; i < 4; i++) vloer(.06, .1 + i * .22, .88, .1, '#91663f');
    if (!v) return; const [soort, st] = v.split('-'), s = +st;
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
      const x = .16 + k * .23, y = .15 + i * .22;
      if (!s) { bol(x, y, .03, 1.5, '#a6d36a'); continue; }
      if (soort === 'aard') { bol(x, y, .1 + s * .05, 2.5 + s * 1.7, s === 2 ? '#4f9a3f' : '#6fb552'); if (s === 2 && (i + k) % 2) bol(x, y, .33, 1.8, '#fff'); if (s === 2 && (i + k) % 3 === 0) bol(x + .08, y + .06, .03, 3, '#d9b26a'); }
      else { if (s === 2) bol(x, y, .06, 3.6, '#d8cdb0'); const [a, b] = iso(x, y, .1); g.strokeStyle = s === 2 ? '#2f7d3a' : '#5aa84a'; g.lineWidth = 2; for (const q of [-1, 0, 1]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + q * 2, b - 4 - s * 2, a + q * (3 + s), b - 5 - s * 4); g.stroke(); } }
    }
  },
  huisje() { schaduw(1.1, 1.1, 58); blok(.15, .15, 0, 1.7, 1.7, .95, '#c98f55'); g.strokeStyle = '#a87340'; g.lineWidth = 1; for (let z = .16; z < .95; z += .16) { lijn([.15, 1.85, z], [1.85, 1.85, z]); lijn([1.85, .15, z], [1.85, 1.85, z]); } dak(.15, .15, .95, 1.7, 1.7, .8, '#b8402a', '#c98f55'); deurV(1.86, .8, '#2f6b4a'); raamV(1.86, .3, .36); raamV(1.86, 1.35, .36); raamZ(1.86, .8, .36, .4); blok(.45, .5, 1.35, .2, .2, .5, '#8a4a35'); },
  steenhuis() { schaduw(1.1, 1.1, 58); blok(.15, .15, 0, 1.7, 1.7, 1.25, '#b5573c'); voegen(1.85, .15, 1.85, 1.25, '#c87a61'); voegZ(1.85, .15, 1.85, 1.25, '#9c4c35'); dak(.15, .15, 1.25, 1.7, 1.7, .85, '#46505c', '#b5573c'); deurV(1.86, .28, '#274b6b'); raamV(1.86, .95, .3, .7, .45); raamV(1.86, .3, .86, .3, .28); raamV(1.86, 1.05, .86, .5, .28); raamZ(1.86, .4, .35); raamZ(1.86, 1.15, .35); blok(1.3, .5, 1.65, .22, .22, .5, '#8a4a35'); },
  boerderij() { schaduw(2.1, 1.1, 92); blok(.15, .15, 0, 3.7, 1.7, .9, '#a9503a'); voegen(1.85, .15, 3.85, .9, '#bf705a'); dak(.15, .15, .9, 3.7, 1.7, 1.15, '#b08d4e', '#a9503a'); deurV(1.86, .7, '#2f6b4a'); raamV(1.86, .28, .34, .28); raamV(1.86, 1.25, .34, .28); raamV(1.86, 1.75, .34, .28); voor(1.86, 2.5, 3.35, 0, .74, '#fffaf0'); voor(1.86, 2.56, 3.29, 0, .68, '#2f6b4a'); g.strokeStyle = '#fffaf0'; g.lineWidth = 1.4; lijn([2.925, 1.86, 0], [2.925, 1.86, .68]); raamZ(3.86, .8, .35, .4); blok(.5, .85, 1.85, .22, .22, .4, '#8a4a35'); },
  stal(v) {
    const [k, gr] = (v || '0-0').split('-').map(Number); vloer(0, 0, 3, 2, '#a98a5c'); vloer(.1, 1.05, 2.8, .85, '#b99a68');
    blok(.1, .08, 0, 2.8, .85, .65, '#8f5a3c'); dak(.1, .08, .65, 2.8, .85, .5, '#5c6670', '#8f5a3c'); for (const x of [.35, 1.25, 2.15]) voor(.94, x, x + .45, 0, .45, '#3a271c');
    for (let i = 0; i < k; i++) varken(.55 + i * .6, 1.35 + (i % 2) * .22, i < gr ? 1.15 : .7);
    g.strokeStyle = '#f3e6cd'; g.lineWidth = 2.4; for (const z of [.14, .3]) { lijn([.04, 1.96, z], [2.96, 1.96, z]); lijn([2.96, 1, z], [2.96, 1.96, z]); } for (let i = 0; i < 6; i++) lijn([.04 + i * .584, 1.96, 0], [.04 + i * .584, 1.96, .4]);
  },
  tent() { schaduw(1.6, 1.1, 78); blok(.15, .15, 0, 2.7, 1.7, .7, '#fff6e6'); for (let i = 0; i < 9; i += 2) { voor(1.86, .15 + i * .3, .45 + i * .3, 0, .7, '#d63a2f'); } for (let i = 0; i < 6; i += 2) zij(2.86, .15 + i * .283, .433 + i * .283, 0, .7, '#b02c24'); voor(1.87, 1.1, 1.9, 0, .58, '#5a3524'); dak(.15, .15, .7, 2.7, 1.7, .85, '#fff6e6', '#fff6e6'); for (let i = 0; i < 9; i += 2) vlak([[.15 + i * .3, 1.97, .64], [.45 + i * .3, 1.97, .64], [.45 + i * .3, 1, 1.55], [.15 + i * .3, 1, 1.55]], '#d63a2f'); },
  winkel() { schaduw(1.1, 1.1, 58); blok(.12, .12, 0, 1.76, 1.76, 1.3, '#e9d9b8'); vloer(.24, .24, 1.52, 1.52, '#7b838b', 1.31); blok(.6, .6, 1.31, .5, .4, .2, '#9aa3ab'); deurV(1.89, 1.32, '#b8402a'); raamV(1.89, .3, .2, .85, .48); voor(1.9, .2, 1.8, 1, 1.24, '#2f6b4a'); schrift(1.9, .5, 1.04, 'WINKEL', '#fff', 8); for (let i = 0; i < 6; i++) vlak([[.22 + i * .26, 1.88, .95], [.48 + i * .26, 1.88, .95], [.48 + i * .26, 2.12, .76], [.22 + i * .26, 2.12, .76]], i % 2 ? '#fff' : '#d63a2f'); raamZ(1.89, .5, .4, .8, .45); },
  cafe() { schaduw(1.6, 1.1, 78); blok(.15, .15, 0, 2.7, 1.5, 1.1, '#7d3b2c'); voegen(1.65, .15, 2.85, 1.1, '#96523f'); dak(.15, .15, 1.1, 2.7, 1.5, .8, '#3f4a44', '#7d3b2c'); deurV(1.66, 1.3, '#1f3d30', .42, .7); raamV(1.66, .4, .28, .65, .42); raamV(1.66, 1.98, .28, .65, .42); voor(1.67, .9, 2.15, .82, 1.06, '#ffc93c'); schrift(1.67, 1.18, .87, 'CAFÉ', '#5a2417', 9); raamZ(2.86, .6, .35, .6); for (const x of [.6, 2.3]) { blok(x, 1.72, 0, .22, .2, .22, '#c98f55'); } },
  speeltuin() { vloer(.05, .05, 1.9, 1.9, '#e8cf96'); blok(.3, .3, 0, .5, .5, .7, '#2f6fae'); dak(.3, .3, .95, .5, .5, .35, '#d63a2f', '#ffc93c'); vlak([[.8, .4, .7], [.8, .7, .7], [1.6, .7, .04], [1.6, .4, .04]], '#ffc93c'); g.strokeStyle = '#d63a2f'; g.lineWidth = 3; lijn([.3, 1.5, 0], [.3, 1.5, .95]); lijn([1.6, 1.5, 0], [1.6, 1.5, .95]); lijn([.3, 1.5, .95], [1.6, 1.5, .95]); g.strokeStyle = '#555'; g.lineWidth = 1; for (const x of [.6, 1.15]) { lijn([x, 1.5, .95], [x, 1.5, .25]); lijn([x + .22, 1.5, .95], [x + .22, 1.5, .25]); blok(x - .02, 1.44, .2, .26, .14, .05, '#2f6fae'); } },
  voetbal() { for (let i = 0; i < 8; i++) vloer(i / 2, 0, .5, 3, i % 2 ? '#5fae45' : '#6fbe52'); g.strokeStyle = '#fff'; g.lineWidth = 1.6; const r = (a, b, c, d) => { lijn([a, b, 0], [c, b, 0]); lijn([c, b, 0], [c, d, 0]); lijn([c, d, 0], [a, d, 0]); lijn([a, d, 0], [a, b, 0]); }; r(.15, .15, 3.85, 2.85); lijn([2, .15, 0], [2, 2.85, 0]); r(.15, .9, .7, 2.1); r(3.3, .9, 3.85, 2.1); const [a, b] = iso(2, 1.5); g.beginPath(); g.ellipse(a, b, 18, 9, 0, 0, 7); g.stroke(); g.lineWidth = 2.6; for (const x of [.15, 3.85]) { lijn([x, 1.1, 0], [x, 1.1, .42]); lijn([x, 1.9, 0], [x, 1.9, .42]); lijn([x, 1.1, .42], [x, 1.9, .42]); } bol(2.2, 1.7, .08, 3, '#ffffff'); },
  kerk() { schaduw(1.1, 2.2, 85); blok(.2, .2, 0, 1.6, 2.6, 1.4, '#a85a40'); voegZ(1.8, .2, 2.8, 1.4, '#924c35'); dakY(.2, .2, 1.4, 1.6, 2.6, 1.1, '#46505c', '#a85a40'); for (const y of [.5, 1.15, 1.8]) { zij(1.81, y, y + .3, .4, 1.05, '#e6dfd0'); zij(1.81, y + .05, y + .25, .45, 1, '#e2a33c'); } blok(.5, 2.7, 0, 1, 1, 2.7, '#b5644a'); voegen(3.7, .5, 1.5, 2.7, '#c57c64'); voegZ(1.5, 2.7, 3.7, 2.7, '#98503a'); const top = [1, 3.2, 4.4]; vlak([[.42, 3.78, 2.7], [1.58, 3.78, 2.7], top], '#46505c'); vlak([[1.58, 2.62, 2.7], [1.58, 3.78, 2.7], top], '#343c46'); deurV(3.71, .78, '#5a3524', .44, .8); voor(3.71, .8, 1.2, 1.9, 2.35, '#4a2a1e'); zij(1.51, 3, 3.4, 1.9, 2.35, '#3a2118'); const [a, b] = iso(1, 3.71, 1.5); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(a, b, 7, 8, .3, 0, 7); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(a, b - 5); g.lineTo(a, b); g.lineTo(a + 3, b + 2); g.stroke(); const [q, r] = iso(...top); g.strokeStyle = '#ffc93c'; g.lineWidth = 2; g.beginPath(); g.moveTo(q, r + 1); g.lineTo(q, r - 12); g.moveTo(q - 4, r - 8); g.lineTo(q + 4, r - 8); g.stroke(); },
  friettent() { schaduw(1, .55, 48); for (const x of [.3, 1.5]) { const [a, b] = iso(x + .1, .93, .12); g.fillStyle = '#23282c'; g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); } blok(.08, .12, .16, 1.84, .76, .86, '#ffc93c'); voor(.89, .3, 1.7, .5, .9, '#5a2417'); vloer(.26, .88, 1.48, .16, '#fff6e6', .5); for (let i = 0; i < 6; i++) vlak([[.24 + i * .255, .88, .98], [.495 + i * .255, .88, .98], [.495 + i * .255, 1.14, .84], [.24 + i * .255, 1.14, .84]], i % 2 ? '#fff' : '#d63a2f'); schrift(.89, .55, .22, 'FRIET', '#c4321f', 10); blok(.72, .3, 1.02, .5, .44, .32, '#d63a2f'); for (let i = 0; i < 9; i++) blok(.78 + (i % 3) * .15, .34 + Math.floor(i / 3) * .13, 1.34, .09, .08, .3 + (i * 5 % 4) * .06, '#ffdf6b'); },
  put() { schaduw(.5, .5, 22); blok(.22, .22, 0, .56, .56, .34, '#a5a9ab'); vloer(.32, .32, .36, .36, '#2a93a8', .35); g.strokeStyle = '#7a5232'; g.lineWidth = 3; lijn([.24, .5, .3], [.24, .5, .85]); lijn([.76, .5, .3], [.76, .5, .85]); dak(.16, .24, .8, .68, .52, .28, '#b8402a', '#c98f55'); },
  container() { schaduw(1, .55, 50); blok(.08, .12, 0, 1.84, .76, .85, '#e2711d'); g.strokeStyle = '#c25c12'; g.lineWidth = 1.2; for (let x = .2; x < 1.9; x += .14) lijn([x, .88, .05], [x, .88, .8]); schrift(.89, .3, .34, 'TOPSLAG', '#fff', 10); g.strokeStyle = '#8f430c'; lijn([1.92, .5, .05], [1.92, .5, .8]); },
  klinker() { steentjes('#b9583f', '#94432e', '#c76a50'); }, tegel() { vloer(0, 0, 1, 1, '#b9bfc3'); g.strokeStyle = '#98a0a5'; g.lineWidth = 1; lijn([.5, 0, 0], [.5, 1, 0]); lijn([0, .5, 0], [1, .5, 0]); lijn([0, 0, 0], [1, 0, 0]); lijn([0, 0, 0], [0, 1, 0]); },
  grind() { vloer(0, 0, 1, 1, '#d8c9a8'); for (let i = 0; i < 40; i++) { const [a, b] = iso((i * .37) % 1, (i * .61 + .1) % 1); g.fillStyle = i % 2 ? '#bcab88' : '#eee2c6'; g.fillRect(a, b, 2, 1.4); } },
  bloem() { vloer(.12, .12, .76, .76, '#6b4a2e'); const c = ['#e8455a', '#ffc93c', '#ffffff', '#b06ad0']; for (let i = 0; i < 9; i++) { const x = .26 + (i % 3) * .24, y = .26 + Math.floor(i / 3) * .24; bol(x, y, .07, 4.4, '#4f9a3f'); bol(x, y, .22, 3.4, c[(i * 3) % 4]); } },
  heg() { schaduw(.5, .5, 28); blok(.08, .08, 0, .84, .84, .5, '#3f8443'); g.fillStyle = '#62a95a'; for (let i = 0; i < 16; i++) { const [a, b] = iso(.15 + (i * .31) % .7, .15 + (i * .53) % .7, .5); g.fillRect(a, b, 2.4, 1.8); } },
  berk() { schaduw(.5, .5, 22); blok(.45, .45, 0, .1, .1, .9, '#ece7da'); bol(.5, .5, .95, 14, '#8fbf4d'); bol(.4, .6, 1.3, 12, '#9ccb59'); bol(.55, .5, 1.65, 9, '#a9d667'); },
  eik() { schaduw(.5, .5, 28); blok(.42, .42, 0, .17, .17, .8, '#6d4a2e'); bol(.25, .55, 1.05, 15, '#3f8a45'); bol(.75, .5, 1.1, 15, '#3a8040'); bol(.5, .5, 1.6, 17, '#4d9a50'); },
  lantaarn() { schaduw(.5, .5, 9); blok(.46, .46, 0, .08, .08, 1.4, '#2f4a42'); blok(.4, .4, 1.4, .2, .2, .24, '#ffe08a'); blok(.37, .37, 1.62, .26, .26, .06, '#2f4a42'); },
  tuinbank() { schaduw(.5, .5, 22); for (const x of [.12, .8]) blok(x, .35, 0, .08, .34, .24, '#3c4a44'); blok(.06, .32, .22, .88, .4, .06, '#b5793f'); blok(.06, .28, .34, .88, .06, .22, '#b5793f'); },
  stoel() { schaduw(.5, .5, 14); for (const [x, y] of [[.28, .28], [.66, .28], [.28, .66], [.66, .66]]) blok(x, y, 0, .06, .06, .36, '#6d4a2e'); blok(.25, .25, .36, .5, .5, .07, '#c98f55'); blok(.25, .25, .43, .5, .07, .48, '#b5793f'); },
  fauteuil() { schaduw(.5, .5, 26); kussenBank(.12, .12, .76, .76, '#d9822b'); blok(.12, .36, .3, .16, .52, .2, '#d9822b'); blok(.72, .36, .3, .16, .52, .2, '#d9822b'); },
  bank() { schaduw(1, .5, 46); kussenBank(.08, .12, 1.84, .76, '#2f7f86'); blok(.08, .36, .3, .18, .52, .2, '#2f7f86'); blok(.4, .38, .32, .32, .1, .28, '#ffc93c'); blok(1.74, .36, .3, .18, .52, .2, '#2f7f86'); g.strokeStyle = '#1f5c62'; g.lineWidth = 1; lijn([1, .36, .33], [1, .88, .33]); },
  hoekbank() { schaduw(1.5, 1, 66); kussenBank(.1, .1, 2.8, .8, '#8a4f9e'); blok(.1, .9, 0, .8, 1, .32, '#75428a'); blok(.1, .1, .3, .24, 1.8, .5, '#8a4f9e'); blok(2.72, .34, .3, .18, .56, .2, '#8a4f9e'); blok(1.6, .36, .32, .32, .1, .28, '#fff6e6'); },
  tafel() { schaduw(1, .5, 40); for (const [x, y] of [[.15, .15], [1.78, .15], [.15, .78], [1.78, .78]]) blok(x, y, 0, .08, .08, .52, '#7a5232'); blok(.08, .08, .52, 1.84, .84, .08, '#c98f55'); bol(1, .5, .68, 5, '#e8455a'); },
  plant() { schaduw(.5, .5, 14); blok(.34, .34, 0, .32, .32, .28, '#e9e2d2'); bol(.42, .55, .5, 9, '#3f8a45'); bol(.62, .45, .62, 9, '#4d9a50'); bol(.5, .5, .85, 8, '#62b05e'); },
  lamp() { schaduw(.5, .5, 12); blok(.38, .38, 0, .24, .24, .04, '#444b50'); blok(.48, .48, .04, .04, .04, 1, '#444b50'); blok(.3, .3, 1.02, .4, .4, .32, '#ffe08a'); },
  kleed() { vloer(.08, .08, 2.84, 1.84, '#a8382c'); vloer(.2, .2, 2.6, 1.6, '#f3e6cd'); vloer(.32, .32, 2.36, 1.36, '#a8382c'); vlak([[1.5, .45, 0], [2.4, 1, 0], [1.5, 1.55, 0], [.6, 1, 0]], '#e2a33c'); },
  kast() { blok(.08, .08, 0, .84, .6, 1.6, '#8f5f38'); for (let i = 0; i < 4; i++) { voor(.69, .16, .84, .1 + i * .38, .38 + i * .38, '#5c3b21'); for (let k = 0; k < 5; k++) voor(.695, .18 + k * .12, .27 + k * .12, .1 + i * .38, .3 + i * .38 + (k % 2) * .04, ['#d63a2f', '#2f6fae', '#ffc93c', '#3d8b4f', '#fff6e6'][(k + i) % 5]); } },
  tv() { blok(.08, .15, 0, 1.84, .55, .36, '#8f5f38'); blok(.35, .3, .42, 1.3, .08, .76, '#20262b'); voor(.39, .41, 1.59, .48, 1.12, '#4aa3c7'); voor(.39, .41, 1.59, .48, .66, '#5fae45'); },
  bed() { blok(.08, .08, 0, 1.84, 2.84, .28, '#8f5f38'); blok(.12, .14, .28, 1.76, 2.74, .16, '#ffffff'); blok(.1, 1, .3, 1.8, 1.9, .18, '#2f6fae'); blok(.25, .25, .44, .65, .45, .1, '#f3f6f8'); blok(1.1, .25, .44, .65, .45, .1, '#f3f6f8'); blok(.08, .04, 0, 1.84, .1, .8, '#8f5f38'); },
  keuken() { blok(.05, .08, 0, 2.9, .8, .62, '#f3efe6'); blok(.02, .05, .62, 2.96, .86, .07, '#59636b'); vloer(.4, .25, .7, .42, '#c9d3d8', .7); g.strokeStyle = '#e8eef1'; g.lineWidth = 2.5; lijn([.75, .2, .7], [.75, .2, 1]); lijn([.75, .2, 1], [.75, .42, 1]); vloer(1.8, .2, .8, .5, '#22282c', .7); for (const x of [.95, 1.9]) { g.strokeStyle = '#cfc8b8'; g.lineWidth = 1.2; lijn([x, .88, .05], [x, .88, .6]); } for (const x of [2, 2.4]) { const [a, b] = iso(x, .45, .7); g.strokeStyle = '#d63a2f'; g.beginPath(); g.ellipse(a, b, 5, 2.5, 0, 0, 7); g.stroke(); } },
  bad() { schaduw(1, .5, 46); blok(.08, .1, 0, 1.84, .8, .45, '#f7f9fa'); vloer(.2, .22, 1.6, .56, '#7fc8dd', .46); for (const [x, y] of [[.5, .4], [.8, .55], [1.1, .4]]) bol(x, y, .5, 4, '#ffffff'); g.strokeStyle = '#9fb0b8'; g.lineWidth = 3; lijn([1.8, .5, .45], [1.8, .5, .72]); },
  haard() { blok(.1, .08, 0, 1.8, .6, .85, '#a9503a'); voegen(.68, .1, 1.9, .85, '#bf705a'); blok(.04, .04, .85, 1.92, .7, .08, '#c98f55'); blok(.6, .08, .93, .8, .4, .95, '#a9503a'); voor(.69, .6, 1.4, .04, .58, '#22160f'); vlak([[.75, .7, .05], [1.25, .7, .05], [1.1, .7, .42], [1, .7, .25], [.88, .7, .46]], '#f28c28'); vlak([[.88, .7, .05], [1.14, .7, .05], [1, .7, .28]], '#ffd95a'); },
};
const spriteBuf = {}, SS = 3;
function sprite(k, v = '', r = 0) {
  const key = k + v + r; if (spriteBuf[key]) return spriteBuf[key];
  const D = DING[k], w = r ? D.d : D.w, d = r ? D.w : D.d, p = 26, c = document.createElement('canvas');
  const L = d * TW + p, R = w * TW + p, T = D.h * TW + 24, B = (w + d) * TH + 14;
  c.width = (L + R) * SS; c.height = (T + B) * SS; g = c.getContext('2d'); g.scale(SS, SS); g.translate(L, T); if (r) g.scale(-1, 1);
  TEKEN[k](v); return spriteBuf[key] = { c, x: -L, y: -T, w: L + R, h: T + B };
}
const plaatjeBuf = {};
function plaatje(k) { if (!plaatjeBuf[k]) { const v = k === 'akker' ? 'aard-2' : k === 'stal' ? '3-1' : '', s = sprite(k, v), c = document.createElement('canvas'), q = Math.min(180 / s.w, 150 / s.h, 2); c.width = s.w * q; c.height = s.h * q; c.getContext('2d').drawImage(s.c, 0, 0, c.width, c.height); plaatjeBuf[k] = c.toDataURL(); } return plaatjeBuf[k]; }

// Poppetje in het dorp
function pop(q, x, y, p, fase, loopt, jij) {
  const sw = loopt ? Math.sin(fase * 9) * 3 : 0, hop = loopt ? Math.abs(Math.cos(fase * 9)) * 1.2 : 0;
  q.save(); q.translate(x, y); q.fillStyle = 'rgba(20,45,20,.25)'; q.beginPath(); q.ellipse(0, 0, 8, 4, 0, 0, 7); q.fill();
  q.fillStyle = '#33415c'; q.fillRect(-4, -10 + Math.max(0, sw) * .4, 3.4, 10 - Math.max(0, sw)); q.fillRect(.8, -10 + Math.max(0, -sw) * .4, 3.4, 10 - Math.max(0, -sw)); q.translate(0, -hop);
  q.fillStyle = p.shirt; q.beginPath(); q.roundRect(-5.5, -22, 11, 13, 4); q.fill(); q.fillStyle = p.h; q.beginPath(); q.arc(-6.4, -12 + sw * .4, 2, 0, 7); q.arc(6.4, -12 - sw * .4, 2, 0, 7); q.fill(); q.fillStyle = tint(p.shirt, .8); q.beginPath(); q.roundRect(-7.6, -21, 2.8, 9 + sw * .4, 1.4); q.roundRect(4.8, -21, 2.8, 9 - sw * .4, 1.4); q.fill();
  q.fillStyle = p.k; if (p.s === 3) { q.beginPath(); q.roundRect(-6.5, -33, 13, 14, 5); q.fill(); }
  q.fillStyle = p.h; q.beginPath(); q.arc(0, -27, 5.8, 0, 7); q.fill();
  if (p.baard) { q.fillStyle = p.k; q.beginPath(); q.arc(0, -26, 5.8, .25, Math.PI - .25); q.fill(); }
  q.fillStyle = '#2b2320'; q.fillRect(-2.8, -28, 1.5, 1.9); q.fillRect(1.3, -28, 1.5, 1.9);
  if (p.pet) { q.fillStyle = p.pet; q.beginPath(); q.arc(0, -29, 6.2, Math.PI, 0); q.fill(); q.fillRect(-2, -30, 10, 1.8); }
  else if (p.s) { q.fillStyle = p.k; q.beginPath(); q.arc(0, -28.6, 6.3, Math.PI * (p.s === 2 ? .92 : 1), Math.PI * (p.s === 2 ? .08 : 0)); q.fill(); if (p.s === 2) q.fillRect(-6, -31, 4, 4); }
  if (jij) { q.translate(0, -46 + Math.sin(fase * 2.5) * 2); q.fillStyle = '#7a5232'; q.fillRect(-6, -8, 1.6, 16); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { q.fillStyle = (i + j) % 2 ? '#fff' : '#d63a2f'; q.fillRect(-4.4 + i * 3.4, -8 + j * 3.4, 3.4, 3.4); } }
  q.restore();
}
// Portret als SVG
function portret(p, bg) {
  const haar = p.s === 0 ? '' : p.s === 3 ? `<path d="M24 40c0-34 52-34 52 0v26H24z" fill="${p.k}"/>` : '';
  const voorhaar = p.pet ? `<path d="M29 37c0-28 42-28 42 0z" fill="${p.pet}"/><rect x="26" y="34" width="54" height="5" rx="2.5" fill="${p.pet}" /><path d="M29 37h42v2H29z" fill="#0003"/>` : p.s === 0 ? '' : p.s === 2 ? `<path d="M29 42c-4-32 46-34 42 0-4-12-14-14-22-13-8 0-16 2-20 13z" fill="${p.k}"/>` : `<path d="M29 38c0-28 42-28 42 0-6-9-10-10-21-10s-15 1-21 10z" fill="${p.k}"/>`;
  return `<svg class="kop" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${haar}<path d="M12 100c0-28 18-33 38-33s38 5 38 33z" fill="${p.shirt}"/><path d="M12 100c0-28 18-33 38-33s38 5 38 33z" fill="#0001"/><rect x="42" y="56" width="16" height="17" rx="7" fill="${p.h}"/><path d="M42 64q8 6 16 0v-4H42z" fill="#0002"/><circle cx="28.500" cy="44" r="4.500" fill="${p.h}"/><circle cx="71.500" cy="44" r="4.500" fill="${p.h}"/><rect x="29" y="20" width="42" height="45" rx="20" fill="${p.h}"/>${p.baard ? `<path d="M29 45c0 28 42 28 42 0-4 5-8 6-21 6s-17-1-21-6z" fill="${p.k}"/>` : ''}<circle cx="42" cy="42" r="2.800" fill="#2b2320"/><circle cx="58" cy="42" r="2.800" fill="#2b2320"/><path d="M42 54q8 7 16 0" stroke="${p.baard ? '#fff' : '#8c4a3a'}" stroke-width="3" fill="none" stroke-linecap="round"/>${p.bril ? '<g fill="none" stroke="#222" stroke-width="2.200"><circle cx="42" cy="42" r="7"/><circle cx="58" cy="42" r="7"/><path d="M49 42h2"/></g>' : ''}${voorhaar}</svg>`;
}
const IC = {
  eur: '<circle cx="12" cy="12" r="10" fill="#ffc93c"/><circle cx="12" cy="12" r="7.500" fill="none" stroke="#c98a0b" stroke-width="1.500"/><path d="M15.500 8.500a4.500 4.500 0 1 0 0 7M7.500 11h6M7.500 13.300h5" stroke="#7d5200" stroke-width="1.700" fill="none"/>',
  mens: '<circle cx="12" cy="7.500" r="4.500" fill="#f0c29b"/><path d="M3 22c0-8 4-9 9-9s9 1 9 9z" fill="#2f6fae"/>',
  sfeer: '<path d="M12 21S2 14.500 2 8.500A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 10 2.500C22 14.500 12 21 12 21z" fill="#e8455a"/>',
  doos: '<path d="M2 7l10-5 10 5v10l-10 5-10-5z" fill="#e2711d"/><path d="M2 7l10 5 10-5M12 12v10" stroke="#8f430c" stroke-width="1.500" fill="none"/>',
  aard: '<ellipse cx="9" cy="14" rx="7" ry="5.500" fill="#d9b26a"/><ellipse cx="16" cy="10" rx="6" ry="4.800" fill="#c79a4c"/><circle cx="8" cy="13" r="1" fill="#8d6a30"/><circle cx="16" cy="9" r="1" fill="#8d6a30"/>',
  biet: '<path d="M12 22c-5-3-7-6-7-9 0-3 3-4 7-4s7 1 7 4c0 3-2 6-7 9z" fill="#d8cdb0"/><path d="M12 10C8 8 7 4 8 1c3 1 4 4 4 9 0-5 2-8 5-8 0 4-2 7-5 8z" fill="#3d8b4f"/>',
  hout: '<rect x="2" y="4" width="20" height="5" rx="1" fill="#c98f55"/><rect x="2" y="10" width="20" height="5" rx="1" fill="#b5793f"/><rect x="2" y="16" width="20" height="5" rx="1" fill="#c98f55"/>',
  steen: '<path d="M2 5h9v6H2zM13 5h9v6h-9zM7 13h10v6H7z" fill="#b5573c"/><path d="M2 13h3v6H2zM19 13h3v6h-3z" fill="#9c4c35"/>',
  pan: '<path d="M2 20V9q3-6 6 0 3-6 6 0 3-6 8 0v11q-4-6-8 0-3-6-6 0-3-6-6 0z" fill="#b8402a"/>',
  specie: '<path d="M4 9h16l-3 12H7z" fill="#59636b"/><ellipse cx="12" cy="9" rx="8" ry="3.500" fill="#c3c8cb"/><path d="M14 9l6-7" stroke="#7a5232" stroke-width="2.500"/>',
  lijm: '<path d="M7 10h10v12H7z" fill="#ffc93c"/><path d="M8.500 10L11 3h2l2.500 7z" fill="#d63a2f"/><path d="M7 14h10v4H7z" fill="#fff"/>',
  vlees: '<path d="M4 9c3-6 13-7 16-1s-2 13-9 12C5 19 2 14 4 9z" fill="#e2707f"/><path d="M8 10c2-3 7-3 8 0s-1 6-4 6-5-3-4-6z" fill="#f7c3c8"/><circle cx="12" cy="12" r="2" fill="#fff"/>',
  hamer: '<path d="M4 3h11l4 5h-5v3H9V8H4z" fill="#59636b"/><rect x="9.500" y="10" width="4" height="12" rx="1.500" fill="#b5793f"/>',
  lijst: '<rect x="4" y="3" width="16" height="19" rx="2" fill="#fff6e6"/><rect x="8" y="1" width="8" height="4" rx="1.500" fill="#b5793f"/><path d="M7 10l1.500 1.500L11 9M7 16l1.500 1.500L11 15" stroke="#3d8b4f" stroke-width="1.800" fill="none"/><path d="M13 10.500h4.500M13 16.500h4.500" stroke="#59636b" stroke-width="1.800"/>',
  meer: '<path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>', druppel: '<path d="M12 2c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z" fill="#2a93a8"/>',
  kruis: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>', deur: '<path d="M3 11l9-8 9 8v11H3z" fill="#b8402a"/><rect x="9" y="12" width="6" height="10" fill="#fff6e6"/>',
};
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
