// Bewaren, herstellen en reservekopieën. Een dorp wordt nooit in zijn geheel geweigerd of ongemerkt overschreven.
const SLEUTEL = 'odiliapeel-1', KOPIE = 'odiliapeel-kopie', KAPOT = 'odiliapeel-kapot';
const lees = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
let opslagOk = true, verouderd = false, bezoek = null; // bezoek = eigen dorp, zolang je bij iemand anders kijkt

// De klok. Het spel gebruikt de tijd van de website, niet die van de telefoon: die kun je vooruitzetten.
// Zonder verbinding loopt de tijd door vanaf het laatst bewaarde moment, zolang het spel open staat.
const klok = { basis: Date.now(), tik: performance.now(), echt: false };
try { const t = JSON.parse(lees(SLEUTEL))?.klok; if (Number.isFinite(t)) klok.basis = t; } catch { }
const nu = () => Math.round(klok.basis + performance.now() - klok.tik);
function zetKlok(t) { if (!Number.isFinite(t)) return; if (!klok.echt || Math.abs(t - nu()) > 2000) { klok.basis = t; klok.tik = performance.now(); } klok.echt = true; if (speelt) { tijdHerstel(S); if (bezoek) tijdHerstel(bezoek); } }
async function haalTijd() { try { const r = await fetch('index.html?klok=' + Math.random().toString(36).slice(2), { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(8000) }); zetKlok(Date.parse(r.headers.get('date'))); } catch { } }
const weekNr = () => Math.floor((nu() + 262800000) / 6048e5); // weken vanaf maandag; dezelfde som staat in firebase-regels.json
const dagNr = (d) => { const [j, m, t] = String(d).split('-').map(Number); return Date.UTC(j, m - 1, t); };
// Tijden die door een verzette klok in de toekomst liggen, gaan terug naar nu. Er verdwijnt niets uit het dorp.
function tijdHerstel(s) {
  if (!klok.echt || !s) return; const T = nu(), c = (o, k) => { if (o[k] > T) o[k] = T; };
  for (const o of s.dingen) { c(o, 't'); c(o, 's'); for (const b of o.big || []) c(b, 's'); if (o.bouw) o.bouw = Math.min(o.bouw, T + (o.duur || GROEI.tijd[(o.n || 1) - 1] * 1000)); }
  for (const k in s.klets) if (s.klets[k] > T) s.klets[k] = 0;
  if (s.feestT > T + 18e4) s.feestT = 0; if (s.evT > T + 9e4) s.evT = T; if (s.orderT > T + 9e4) s.orderT = T; c(s, 'gestart');
  const dag = dagNr(dagNaam(0)); if (s.dag && dagNr(s.dag.d) > dag) s.dag = null; for (const e of s.schapen) c(e, 's'); if (s.kroef?.klaar > T + KROEF.tijd * 1000) s.kroef.klaar = T + KROEF.tijd * 1000; if (s.pan?.klaar > T + BAKTIJD * 1000) s.pan.klaar = T + BAKTIJD * 1000; if (s.markt?.u > Math.floor(T / 36e5)) s.markt = null; if (s.week?.nr > weekNr()) s.week = null; if (dagNr(s.reeksDag) > dag) { s.reeks = 0; s.reeksDag = ''; }
}

// Welke opdracht is aan de beurt? Gaat op naam (id), zodat opdrachten ertussen of eruit kunnen.
function taakVan(d) {
  const af = Array.isArray(d.af) ? d.af : TAAK_V1.slice(0, Math.max(0, Math.floor(+d.taak) || 0));
  let i = -1; TAAK.forEach((t, j) => { if (af.includes(t.id)) i = j; }); return i + 1;
}
const rakenElkaar = (a, b) => { const m = (o) => o.r % 2 ? [DING[o.k].d, DING[o.k].w] : [DING[o.k].w, DING[o.k].d], [w, d] = m(a), [v, e] = m(b), laag = (o) => !!(DING[o.k].grond || DING[o.k].plat); return laag(a) === laag(b) && a.x < b.x + v && b.x < a.x + w && a.y < b.y + e && b.y < a.y + d; };
// Maakt van elk oud dorp een dorp dat bij deze versie past. Wat het spel niet kent gaat apart (weg), niet verloren.
function herstel(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d) || !Array.isArray(d.dingen)) return null;
  const s = { ...nieuw('', null), ...structuredClone(d), v: 1 }, getal = (v, r) => Number.isFinite(v) ? v : r, obj = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  s.naam = String(d.naam || 'Naamloos').slice(0, 16); s.kijk = obj(d.kijk).shirt ? s.kijk : { h: '#f0c29b', k: '#7a4a24', s: 2, shirt: '#d63a2f' };
  s.eur = Math.max(0, getal(d.eur, 0)); s.taak = taakVan(d); s.kamer = Math.max(0, Math.min(KAMER.length - 1, Math.floor(getal(d.kamer, 0)))); for (const k of ['tel', 'vriend', 'klets', 'mat', 'win', 'prijs', 'streek']) s[k] = obj(s[k]);
  const weg = obj(s.weg); s.weg = { dingen: [], binnen: [], mat: { ...obj(weg.mat) } };
  for (const l of ['dingen', 'binnen']) {
    const goed = []; const zet = (o, terug) => { if (!o || typeof o !== 'object') return; const k = HERNOEMD[o.k] || o.k, n = { ...o, k }; if (!Object.hasOwn(DING, k) || !Number.isInteger(o.x) || !Number.isInteger(o.y) || (terug && goed.some((e) => rakenElkaar(e, n)))) return s.weg[l].push(o); if (k === 'stal' && !Array.isArray(n.big)) n.big = []; if (n.gewas && !Object.hasOwn(GEWAS, n.gewas)) n.gewas = null; if ('n' in n) { n.n = Math.floor(+n.n); if (!DING[k].groei || !(n.n > 1)) delete n.n; else n.n = Math.min(5, n.n); } goed.push(n); };
    for (const o of Array.isArray(d[l]) ? d[l] : []) zet(o); for (const o of Array.isArray(weg[l]) ? weg[l] : []) zet(o, true); s[l] = goed;
  }
  for (const [k, v] of Object.entries({ ...s.mat })) if (!Object.hasOwn(MAT, k) || !Number.isFinite(v)) { delete s.mat[k]; if (v) s.weg.mat[k] = v; } for (const [k, v] of Object.entries(s.weg.mat)) if (Object.hasOwn(MAT, k) && Number.isFinite(v)) { s.mat[k] = (s.mat[k] || 0) + v; delete s.weg.mat[k]; }
  s.grond = Math.max(0, Math.min(GROND.length, Math.floor(getal(+d.grond, 0)))); s.wol = Math.max(0, Math.floor(getal(d.wol, 0))); if (!Number.isFinite(s.kroef?.n + s.kroef?.klaar + s.kroef?.geld)) s.kroef = null; if (!Number.isFinite(s.pan?.klaar + s.pan?.geld) || !Object.hasOwn(SNACK, s.pan.k)) s.pan = null; s.schapen = (Array.isArray(s.schapen) ? s.schapen : []).filter((e) => e && Number.isFinite(e.s)); s.kunst = (Array.isArray(s.kunst) ? s.kunst : []).filter((e) => e && e.titel);
  s.orders = (Array.isArray(s.orders) ? s.orders : []).filter((o) => o && Object.hasOwn(MENSEN, o.w) && Object.hasOwn(MAT, o.k)); if (!Array.isArray(s.dag?.q)) s.dag = null; if (s.ev && !Object.hasOwn(EVENT, s.ev)) s.ev = null;
  s.id = Math.max(1, getal(s.id, 1), ...s.dingen.concat(s.binnen).map((o) => (o.id || 0) + 1)); return s;
}
function laad() {
  const ruw = lees(SLEUTEL); if (!ruw) return null; let d = null; try { d = JSON.parse(ruw); } catch { } const s = herstel(d);
  if (!s) { try { localStorage.setItem(KAPOT, ruw); } catch { } return null; } return s;
}
function bewaar() {
  if (!speelt || bezoek || verouderd) return;
  try { S.spel = VERSIE; S.klok = nu(); S.af = TAAK.slice(0, S.taak).map((t) => t.id); localStorage.setItem(SLEUTEL, JSON.stringify(S)); opslagOk = true; } catch { opslagOk = false; }
}
// Reservekopieën: per soort een paar, zodat een dagkopie nooit de kopie van vóór een update verdringt
const KOPIES = { update: ['Van vóór een update', 3], dag: ['Dagelijkse kopie', 3], wissel: ['Van vóór een ander dorp', 3] };
const kopieen = () => { try { const l = JSON.parse(lees(KOPIE)); return Array.isArray(l) ? l.filter((k) => k && typeof k.d === 'string' && KOPIES[k.soort]) : []; } catch { return []; } };
function maakKopie(soort) {
  const d = lees(SLEUTEL); if (!d) return; let l = kopieen(); if (l[0]?.d === d) return; l.unshift({ t: nu(), soort, d }); const n = {}; l = l.filter((k) => (n[k.soort] = (n[k.soort] || 0) + 1) <= KOPIES[k.soort][1]);
  try { localStorage.setItem(KOPIE, JSON.stringify(l)); } catch { try { localStorage.setItem(KOPIE, JSON.stringify(l.slice(0, 1))); } catch { } }
}
function kopieBijStart() { // vóórdat deze versie iets opslaat
  const ruw = lees(SLEUTEL); if (!ruw) return; let spel = 0; try { spel = JSON.parse(ruw)?.spel || 1; } catch { } if (spel !== VERSIE) return maakKopie('update'); dagKopie();
}
function dagKopie() { if (!kopieen().some((k) => Math.abs(nu() - k.t) < 20 * 36e5)) maakKopie('dag'); }
const kopieInfo = (k) => { let s = null; try { s = herstel(JSON.parse(k.d)); } catch { } return s; };
const wanneer = (t) => new Date(t).toLocaleString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// Staat het spel twee keer open, dan telt het venster waarin het laatst gespeeld is
document.addEventListener('visibilitychange', () => { if (!document.hidden) haalTijd(); }); addEventListener('online', haalTijd); setInterval(() => { if (!document.hidden) haalTijd(); }, 3e5); haalTijd();
addEventListener('storage', (e) => { if (e.key === SLEUTEL && speelt) verouderd = true; });
function bijwerken() { if (!verouderd || document.hidden) return; verouderd = false; if (bezoek) { bezoek = laad() || bezoek; return; } const d = laad(); if (d) { S = d; start(); } }
