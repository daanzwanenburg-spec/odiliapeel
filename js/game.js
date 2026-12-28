// Spelverloop, kaart en bediening
const $ = (i) => document.getElementById(i), cv = $('kaart'), q = cv.getContext('2d');
const rust = matchMedia('(prefers-reduced-motion:reduce)');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), geld = (v) => Math.floor(v).toLocaleString('nl-NL');
const HAAR = ['#2d2420', '#7a4a24', '#d9a441', '#c9742c', '#8d8d8d'], SHIRT = ['#d63a2f', '#2f6fae', '#3d8b4f', '#ffc93c', '#8a4f9e', '#33415c'];

function nieuw(naam, kijk) {
  return { v: 1, naam, kijk, eur: 120, mat: {}, tel: {}, vriend: {}, klets: {}, taak: 0, dingen: [], binnen: [], kamer: 0, id: 1, orders: [], orderT: 0, feestT: 0, gestart: nu() };
}
function voorbeeld() { // dorpje achter het startscherm
  const s = nieuw('', { h: '#f0c29b', k: HAAR[1], s: 2, shirt: SHIRT[0] }), z = (k, x, y, r = 0, e = {}) => s.dingen.push({ id: s.id++, k, x, y, r, t: 0, ...e });
  s.taak = 24; z('huisje', 2, 6); z('steenhuis', 5, 6); z('kerk', 9, 1); z('boerderij', 3, 1); z('cafe', 9, 6); z('put', 8, 8); z('stal', 2, 10, 0, { big: [{ s: 0 }, { s: 0 }, { s: nu() }] }); z('steenhuis', 9, 9); z('container', 6, 12);
  for (let i = 0; i < 13; i++) { z('klinker', i, 5); if (i > 5) z('klinker', 8, i); }
  for (let x = 6; x < 8; x++) for (let y = 9; y < 12; y++) z('akker', x, y, 0, { gewas: x % 2 ? 'aard' : 'biet', s: 0, d: 1 });
  [[1, 4], [7, 3], [12, 4], [12, 8], [1, 8], [0, 1], [8, 0], [12, 11]].forEach((p, i) => z(i % 2 ? 'eik' : 'berk', ...p)); [[4, 8], [5, 8], [7, 4], [4, 4], [11, 4]].forEach((p) => z('bloem', ...p)); z('lantaarn', 7, 6); z('tuinbank', 11, 8);
  return s;
}
let speelt = false, S, scene = 'buiten', I = {}, vol, pave, modus = null, blad = null, poppen = [], ik, vonken = [], teksten = [], jet = null, jetT = nu() + 45000, bus = null;
let cam = { x: 0, y: 160, z: 1 }, W = 0, H = 0, DPR = 1, grondBuf = null, vuil = true;

/* ---------- Rekenen ---------- */
const fase = (i = S.taak) => { let f = 0; FASE.forEach((r, j) => { if (i >= r[1]) f = j; }); return f; };
const veld = () => scene === 'buiten' ? FASE[fase()][2] : KAMER[S.kamer];
const lijst = () => scene === 'buiten' ? S.dingen : S.binnen;
const maat = (o) => { const D = DING[o.k]; return o.r % 2 ? [D.d, D.w] : [D.w, D.d]; };
const open = (w) => S.taak >= MENSEN[w].vanaf, kan = (k) => S.taak >= Math.max(DING[k].t || 0, MENSEN[DING[k].door].vanaf);
const hart = (w) => Math.min(5, Math.floor(Math.sqrt((S.vriend[w] || 0) / 4)));
const prijs = (e, w) => Math.max(1, Math.round(e * (1 - hart(w) * .03)));
const tel = (k, a = 1) => { S.tel[k] = (S.tel[k] || 0) + a; };
const totaal = () => Object.values(S.mat).reduce((a, b) => a + b, 0);
function herbereken() {
  const n = veld(); vol = Array(n * n).fill(null); pave = Array(n * n).fill(null);
  for (const o of lijst()) { const [w, d] = maat(o), D = DING[o.k], b = D.grond || D.plat ? pave : vol; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) if (o.x + i < n && o.y + j < n) b[(o.y + j) * n + o.x + i] = o; }
  let sfeer = 0, putten = 0, opslag = 60, bewoners = 1, gez = 0; const huizen = [], nuu = nu(), niveaus = {}; let n3 = 0;
  for (const o of S.binnen) gez += DING[o.k].gez || 0;
  for (const o of S.dingen) { const D = DING[o.k]; sfeer += D.sfeer || 0; if (o.k === 'put') putten++; opslag += (D.opslag || 0) * niv(o); if (D.groei) { niveaus[o.k] = Math.max(niveaus[o.k] || 0, niv(o)); if (niv(o) > 2) n3++; } if (D.wonen && !o.eigen) huizen.push(o); }
  huizen.forEach((o, i) => { o.mist = putten * 4 < i + 2 ? 'druppel' : sfeer < (i + 1) * 6 ? 'sfeer' : ''; o.nodig = (i + 1) * 6; if (!o.mist) { bewoners += DING[o.k].wonen + niv(o) - 1; if (!o.t) o.t = nuu; } else o.t = 0; });
  I = { sfeer, putten, opslag, bewoners, gez, bonus: 1 + Math.min(gez, 150) / 100, niv: niveaus, n3, max: Math.max(0, ...Object.values(niveaus)) }; I.min = S.dingen.reduce((a, o) => a + perMin(o), 0) * I.bonus; vuil = true;
}
const niv = (o) => o.n || 1, stalMax = (o) => 2 + niv(o) * 2, hoog = (o) => DING[o.k].h + extraHoog(o.k, niv(o));
const perMin = (o) => { const D = DING[o.k]; return !D.huur || o.eigen || o.mist ? 0 : D.huur * GROEI.huur[niv(o) - 1]; };
function groeiKost(o) { const D = DING[o.k], n = niv(o); if (!D.groei || o.eigen || n > 4) return null; const k = { eur: D.huur ? Math.round(D.huur * GROEI.prijs[n - 1] / 10) * 10 : GROEI.vast[n - 1] }; for (const [m, v] of Object.entries(D.kost)) if (m !== 'eur') k[m] = Math.min(60, Math.ceil(v * GROEI.mat[n - 1])); if (o.k === 'container') k.lijm = 2 * n; return k; }
function werkAf() { let t = 0; for (const o of S.dingen) if (o.bouw && nu() >= o.bouw) { const h = Math.floor(huur(o)); S.eur += h; if (DING[o.k].huur) o.t = nu(); o.n = Math.min(5, niv(o) + 1); delete o.bouw; delete o.duur; delete o.op; t++; if (scene === 'buiten') zweef(o, 'Niveau ' + o.n); meld(`${DING[o.k].naam} is nu niveau ${o.n}!`); } if (t) { feestje(60); klaar(); } }
const huur = (o) => { const D = DING[o.k]; return !D.huur || o.eigen || o.mist || !o.t ? 0 : Math.max(0, Math.min(60, (nu() - o.t) / 6e4)) * perMin(o) * I.bonus; };
const kasHuur = () => S.dingen.reduce((a, o) => a + huur(o), 0);
const rijp = (o) => o.gewas && nu() >= o.s + o.d;
const plantTijd = (k) => GEWAS[k].tijd * 1000 / (I.putten ? 2 : 1);
const bigRijp = (b) => nu() >= b.s + BIG.tijd * 1000;
function varkenPrijs(w) { const t = Math.floor(nu() / 9e4), h = Math.sin(t * 12.9 + (w === 'geert' ? 1 : 7.3)) * 43758.5; return Math.round(BIG.basis * (.78 + (h - Math.floor(h)) * .55)); }
function vriend(w, a = 1) { const v = hart(w); S.vriend[w] = (S.vriend[w] || 0) + a; if (hart(w) > v) meld(`${MENSEN[w].kort} is nu een betere vriend: ${hart(w) * 3}% korting`); }
function klaar() { // na elke actie
  herbereken(); const T = TAAK[S.taak]; if (speelt) bewaar(); balk(); if (blad) toon(blad, true);
  if (T && T.tel(S, I) >= T.doel) $('taak').classList.add('af'); else $('taak').classList.remove('af');
}
const plek = () => I.opslag - totaal();

/* ---------- Meldingen ---------- */
let meldT; function meld(t) { $('meld').textContent = t; $('meld').hidden = false; clearTimeout(meldT); meldT = setTimeout(() => $('meld').hidden = true, 2800); }
function zweef(o, t) { const [w, d] = maat(o), [a, b] = iso(o.x + w / 2, o.y + d / 2, hoog(o) * .7); teksten.push({ x: a, y: b, t, s: performance.now() }); }
function feestje(n = 90) { if (rust.matches) return; for (let i = 0; i < n; i++) vonken.push({ x: W / 2 + (Math.random() - .5) * W * .5, y: H * .35, a: (Math.random() - .5) * 9, b: -Math.random() * 11, c: SHIRT[i % 5], s: 3 + Math.random() * 5 }); }

/* ---------- Kopen en bouwen ---------- */
const MATS = Object.keys(MAT);
function tekort(kost, w) { const r = []; for (const [k, v] of Object.entries(kost)) if (k === 'eur') { if (S.eur < prijs(v, w)) r.push(['eur', Math.ceil(prijs(v, w) - S.eur)]); } else if ((S.mat[k] || 0) < v) r.push([k, v - (S.mat[k] || 0)]); return r; }
function betaal(kost, w) { for (const [k, v] of Object.entries(kost)) if (k === 'eur') S.eur -= prijs(v, w); else S.mat[k] -= v; }
const mistTekst = (r) => 'Je mist nog ' + r.map(([k, v]) => k === 'eur' ? `€ ${v}` : `${v} ${MAT[k].naam.toLowerCase()}`).join(', ');
function past(k, x, y, r, zelf) {
  const n = veld(), D = DING[k], [w, d] = r % 2 ? [D.d, D.w] : [D.w, D.d];
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= n || b >= n) return false; const v = vol[b * n + a], p = pave[b * n + a]; if (D.grond || D.plat) { if ((p && p !== zelf) || (v && D.grond)) return false; } else if ((v && v !== zelf) || (p && k === 'akker')) return false; }
  return true;
}
function startBouw(k, verplaats) {
  const D = DING[k]; if (!verplaats) { const r = tekort(D.kost, D.door); if (r.length) return meld(mistTekst(r)); if (D.water && !I.putten) return meld('Laat eerst een put slaan bij Walter'); }
  const wil = D.m === 'binnen' ? 'binnen' : 'buiten'; if (wil === 'binnen' && !S.dingen.some((o) => o.eigen)) return meld('Bouw eerst je eigen huis'); if (scene !== wil) wissel(wil);
  sluit(); modus = { k, r: verplaats ? verplaats.r : 0, x: 0, y: 0, o: verplaats };
  const [a, b] = verplaats ? [verplaats.x, verplaats.y] : zoekPlek(k); modus.x = a; modus.y = b; bouwBalk(); klemCam();
}
function haalBestrating(x, y) { const n = veld(), o = x >= 0 && y >= 0 && x < n && y < n ? pave[y * n + x] : null; if (!o || !DING[o.k].grond) return meld('Hier ligt geen bestrating'); const a = terug(o); S.dingen.splice(S.dingen.indexOf(o), 1); S.eur += a; zweef(o, `+ € ${a}`); klaar(); }
function zoekPlek(k) { // vrije plek zo dicht mogelijk bij het midden van het scherm
  const [wx, wy] = naarWereld(W / 2, H * .45), cx = (wx / TW + wy / TH) / 2, cy = (wy / TH - wx / TW) / 2; let best = [0, 0], bd = 1e9, n = veld();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (past(k, x, y, 0)) { const e = (x - cx) ** 2 + (y - cy) ** 2; if (e < bd) { bd = e; best = [x, y]; } } return best;
}
function bouwBalk() {
  const D = DING[modus.k]; document.body.classList.toggle('bouwt', true); $('bouwnaam').textContent = modus.o ? `${D.naam} verplaatsen` : D.naam;
  $('bouwtip').textContent = D.reeks && !modus.o ? 'Tik op elke plek waar je dit wilt.' : 'Tik op een plek en kies Plaatsen.'; $('bdraai').hidden = richtingen(modus.k) < 2; $('bzet').hidden = !!(D.reeks && !modus.o); $('bweg').hidden = !D.grond || !!modus.o || (modus.weg && !modus.van); $('bweg').textContent = modus.weg ? 'Weer leggen' : 'Weghalen';
  if (modus.weg) { $('bouwnaam').textContent = 'Bestrating weghalen'; $('bouwtip').textContent = 'Tik op elke tegel die weg mag. Je krijgt de helft terug.'; }
}
function stopBouw() { modus = null; document.body.classList.remove('bouwt'); klaar(); }
function zet() {
  const { k, x, y, r, o } = modus, D = DING[k]; if (!past(k, x, y, r, o)) return meld(kiesUit(['Hier past het niet', 'Dat past niet. Ook niet met duwen.', 'Daar staat al iets. Kijk uit je doppen!']));
  if (o) { o.x = x; o.y = y; o.r = r; delete o.scheef; stopBouw(); return; }
  const t = tekort(D.kost, D.door); if (t.length) { stopBouw(); return meld(mistTekst(t)); }
  betaal(D.kost, D.door); const nw = { id: S.id++, k, x, y, r, t: nu() }; if (D.wonen) { if (k === 'huisje' && !S.dingen.some((e) => e.eigen)) nw.eigen = 1; nw.t = 0; } if (k === 'stal') nw.big = []; if (D.door === 'herman' && (S.dorst || 0) >= 3) { nw.scheef = Math.random() < .5 ? -1 : 1; S.dorst = 0; setTimeout(() => meld('Herman: “Kaarsrecht!” Verplaats het gebouw om het recht te zetten.'), 600); }
  lijst().push(nw); tel('zet:' + k); vriend(D.door); zweef(nw, `- € ${prijs(D.kost.eur, D.door)}`); if (D.w * D.d >= 4 && D.m === 'buiten') feestje(40); maakVrij();
  if (D.reeks) { klaar(); if (tekort(D.kost, D.door).length) { stopBouw(); meld('Je geld is op'); } } else stopBouw();
}
function maakVrij() { herbereken(); for (const p of [ik, ...poppen]) if (p && !vrij(Math.round(p.x), Math.round(p.y))) { const v = vrijePlek(); p.x = p.nx = v[0]; p.y = p.ny = v[1]; p.pad = []; } }
function neemMat(k, a) { if (plek() < a) { meld(open('topslag') ? 'Je opslag is vol. Topslag heeft ruimte.' : 'Je opslag is vol'); return false; } S.mat[k] = (S.mat[k] || 0) + a; return true; }

const DOE = {
  sluit, blad: (b) => toon(b), dicht: stopBouw, zet, draai() { modus.r = (modus.r + 1) % richtingen(modus.k); },
  draaiom(id) { const o = lijst().find((e) => e.id === +id); if (!o) return; const n = richtingen(o.k); for (let i = 1; i < n; i++) { const r = ((o.r || 0) + i) % n; if (past(o.k, o.x, o.y, r, o)) { o.r = r; maakVrij(); return klaar(); } } meld('Hier is geen ruimte om te draaien. Kies Verplaats.'); },
  opruimen() { if (scene !== 'buiten') wissel('buiten'); sluit(); modus = { k: 'klinker', r: 0, x: -9, y: -9, weg: 1 }; bouwBalk(); },
  wegleg() { if (modus.weg) { const k = modus.van; if (k) { const r = tekort(DING[k].kost, DING[k].door); if (r.length) return meld(mistTekst(r)); modus = { k, r: 0, x: -9, y: -9 }; } } else modus = { ...modus, weg: 1, van: modus.k }; bouwBalk(); },
  bouw: (k) => startBouw(k),
  koop(k, a, w) { a = +a; const p = prijs(MAT[k].v, w) * a; if (S.eur < p) return meld(`Je hebt € ${geld(p)} nodig`); if (!neemMat(k, a)) return; S.eur -= p; tel('koop:' + k, a); vriend(w); klaar(); },
  verkoop(k, m) { const a = Math.min(S.mat[k] || 0, +m || 1e9); if (!a) return; S.mat[k] -= a; S.eur += a * MAT[k].verkoop; tel('verkoop:' + k, a); vriend('william'); meld(`Verkocht voor € ${a * MAT[k].verkoop}`); klaar(); },
  dump(k) { const a = S.mat[k] || 0; if (!a || !MAT[k].door) return; const e = Math.floor(a * MAT[k].v / 2); S.mat[k] = 0; S.eur += e; meld(`Joep neemt alles mee voor € ${geld(e)}. Vraag niet waarheen.`); klaar(); },
  leen() { if (S.eur >= 10) return; if (nu() - (S.klets.leen || 0) < 2e4) return meld('William: “Ben ik een bank of een boer? Over een minuutje weer.”'); S.klets.leen = nu(); S.eur += 25; meld('William geeft je € 25. “Van je bieten-oom.”'); klaar(); },
  big(w) { const st = S.dingen.find((o) => o.k === 'stal' && o.big.length < stalMax(o)); if (!st) return meld(S.dingen.some((o) => o.k === 'stal') ? 'Je stal zit vol' : 'Laat Herman eerst een stal bouwen'); if (S.eur < prijs(BIG.prijs, w)) return meld('Niet genoeg geld'); if ((S.mat.biet || 0) < BIG.voer) return meld(`Een big heeft ${BIG.voer} bieten nodig als voer`); S.eur -= prijs(BIG.prijs, w); S.mat.biet -= BIG.voer; st.big.push({ s: nu() }); tel('big:' + w); vriend(w); klaar(); },
  varken(w) { for (const st of S.dingen) if (st.k === 'stal') { const i = st.big.findIndex(bigRijp); if (i >= 0) { st.big.splice(i, 1); const p = varkenPrijs(w); S.eur += p; tel('varken:' + w); tel('varken'); vriend(w, 2); meld(`${MENSEN[w].kort} betaalt € ${p}`); return klaar(); } } meld('Je hebt geen volgroeid varken'); },
  poot(k, id) { const vs = S.dingen.filter((o) => o.k === 'akker' && !o.gewas && (id === 'alle' || o.id === +id)); let a = 0; for (const o of vs) { if (S.eur < GEWAS[k].zaad) break; S.eur -= GEWAS[k].zaad; o.gewas = k; o.s = nu(); o.d = plantTijd(k); a++; } if (!vs.length) return; if (!a) return meld('Geen geld voor pootgoed. William helpt je wel.'); tel('poot', a); if (id !== 'alle' || a === vs.length) sluit(); klaar(); },
  oogst(id) { let a = 0, vl = false; const dubbel = S.as; for (const o of S.dingen) if (o.k === 'akker' && rijp(o) && (id === 'alle' || o.id === +id)) { const op = GEWAS[o.gewas].oogst * (dubbel ? 2 : 1); if (plek() < op) { vl = true; break; } S.mat[o.gewas] = (S.mat[o.gewas] || 0) + op; tel('oogst:' + o.gewas, op); zweef(o, '+' + op); o.gewas = null; a++; } if (a) S.as = false; if (vl) meld('Je opslag is vol. Verkoop eerst wat bij William.'); sluit(); klaar(); },
  innen() { let a = 0; for (const o of S.dingen) { const h = Math.floor(huur(o)); if (h > 0) { zweef(o, '+ € ' + h); a += h; o.t = nu(); } } S.eur += a; klaar(); },
  taak() { const T = TAAK[S.taak]; if (!T || T.tel(S, I) < T.doel) return; const f = fase(); S.eur += T.loon; vriend(T.w, 3); const was = Object.keys(MENSEN).filter(open); S.taak++; feestje(); const g2 = fase(), erbij = Object.keys(MENSEN).filter((w) => open(w) && !was.includes(w)); if (g2 > f) { maakVrij(); vulPoppen(); klaar(); toon(['fase', g2]); } else { vulPoppen(); klaar(); toon(['taken']); } if (erbij.length) meld(`Nieuw in het dorp: ${erbij.map((w) => MENSEN[w].kort).join(' en ')}`); },
  klets(w) { const t = 4e4 - (nu() - (S.klets[w] || 0)); if (t > 0) return meld(`${MENSEN[w].kort} is uitgepraat. Voor nu.`); S.klets[w] = nu(); tel('klets'); vriend(w); blad = ['mens', w, 1 + Math.floor(Math.random() * 4)]; klaar(); },
  rondje() { if (S.eur < 3) return meld('Zelfs een glas water kost hier € 3'); S.eur -= 3; S.dorst = (S.dorst || 0) + 1; tel('rondje'); vriend('herman', 2); meld(['Herman: “Kijk, dat bedoel ik nou!”', 'Herman: “Eentje is geentje.”', 'Herman staat niet meer helemaal waterpas. Dat ga je zien.'][Math.min(2, S.dorst - 1)]); klaar(); },
  friet() { const a = S.mat.aard || 0; if (!a) return; const p = frietPrijs() * a; S.mat.aard = 0; S.eur += p; tel('verkoop:aard', a); tel('friet', a); vriend('hennie'); meld(`Hennie gooit alles in het vet en betaalt € ${geld(p)}`); klaar(); },
  opjagen() { const l = S.dingen.filter((o) => o.gewas && !rijp(o)), b = S.dingen.flatMap((o) => o.big || []).filter((e) => !bigRijp(e)); if (!l.length && !b.length) return meld('Tieneke: “Er groeit helemaal niks! Schande!”'); if (S.eur < 15) return meld('Tieneke werkt niet voor niks: € 15'); S.eur -= 15; for (const o of l) o.d = 0; for (const e of b) e.s = 0; vriend('tieneke'); tel('opjagen'); sluit(); meld('“HUP HUP HUP!” Alles schiet van schrik de grond uit.'); klaar(); },
  joep() { const t = 2e4 - (nu() - (S.klets.joepdeal || 0)); if (t > 0) return meld('Joep is even iets “ophalen”. Zo weer terug.'); if (S.eur < 15) return meld('Joep geeft geen krediet. Joep kent zichzelf.'); const [z, e] = kiesUit(JOEP); S.klets.joepdeal = nu(); tel('joep'); S.eur -= 15; vriend('joep'); const x = gevolg(e); klaar(); toon(['afloop', 'joep', z, x]); },
  event(i) { const E = EVENT[S.ev], c = E?.k[+i]; if (!c) return; const w = E.w; S.evOud = [S.ev, ...(S.evOud || [])].slice(0, 9); S.ev = null; S.evT = nu() + 35e3 + Math.random() * 25e3; const x = gevolg(c[2]); vriend(w, 2); tel('event'); klaar(); toon(['afloop', w, c[1], x]); },
  race(i, inzet) { if (race?.bezig) return; inzet = +inzet; if (S.eur < inzet) return meld('Gijs: “Eerst centen, dan varkens.”'); S.eur -= inzet; race = { bezig: true, op: +i, inzet, p: [0, 0, 0, 0], v: [1, 1, 1, 1], t: 0, win: -1 }; tel('race'); vriend('gijs'); klaar(); toon(['race']); if (rust.matches) { while (race.bezig) raceStap(.1); } },
  groei(id) {
    const o = S.dingen.find((e) => e.id === +id), k = o && groeiKost(o); if (!k || o.bouw) return; if (S.dingen.filter((e) => e.bouw).length >= GROEI.ploegen) return meld('Beide bouwploegen zijn bezig. Of ze hebben pauze, dat zie je niet goed.');
    const t = tekort(k, 'herman'); if (t.length) return meld(mistTekst(t)); betaal(k, 'herman'); o.duur = GROEI.tijd[niv(o) - 1] * 1000; o.bouw = nu() + o.duur; tel('groei'); vriend('herman', 2); sluit(); meld('Herman begint meteen. Na de koffie.'); klaar();
  },
  opvoeren(id) { const o = S.dingen.find((e) => e.id === +id); if (!o?.bouw) return; if (!S.dingen.some((e) => e.k === 'garage')) return meld('Marijn heeft eerst een garage nodig'); const p = opvoerPrijs(o); if (S.eur < p) return meld(`Marijn vraagt € ${geld(p)}`); if (o.op) return meld('Harder dan dit gaat de kraan niet. Hij rookt al.'); S.eur -= p; o.bouw = nu() + (o.bouw - nu()) / 2; o.op = 1; tel('opvoeren'); vriend('marijn', 2); meld('Marijn hangt een turbo aan de hijskraan. Nog maar de helft!'); klaar(); },
  vreten() { const t = 6e5 - (nu() - (S.klets.vreten || 0)); if (t > 0) return meld(`Je zit nog vol. Over ${duur(t)} kun je weer.`); if ((S.mat.vlees || 0) < 10) return meld(`Je hebt 10 stukken vlees nodig en je hebt er ${S.mat.vlees || 0}`); S.mat.vlees -= 10; S.klets.vreten = nu(); tel('vreten'); vriend('knoeris', 3); const e = Math.max(300, Math.round(I.min * 4)); S.eur += e; klaar(); toon(['afloop', 'knoeris', kiesUit(['Na het tiende stuk kreeg je een staande ovatie. Met zoveel energie werk je meteen voor vier.', 'Tien stukken! Je riem is geknapt en heeft een raam geraakt. Daarna heb je een hele straat gebouwd.', '“Gij kunt er nog wel tien op!” Nee. Echt niet. Maar wat een energie.']), `+ € ${geld(e)}`]); },
  fik() { const t = 6e4 - (nu() - (S.klets.fik || 0)); if (t > 0) return meld('Het smeult nog. Even geduld.'); if (!S.dingen.some((o) => o.k === 'vuurkorf')) return meld('Zet eerst een vuurkorf neer. Dat was de afspraak.'); if ((S.mat.hout || 0) < 10) return meld(mistTekst([['hout', 10 - (S.mat.hout || 0)]])); S.mat.hout -= 10; S.klets.fik = nu(); S.as = true; tel('fik'); vriend('poetje', 2); klaar(); toon(['afloop', 'poetje', kiesUit(['Wat een prachtig vuurtje. Iedereen kwam erbij zitten en Hennie nam friet mee.', 'Poetje kijkt al een uur tevreden in de vlammen. Je wenkbrauwen groeien wel weer aan.', 'Het hele dorp heeft gezongen. Vals, maar warm.']), 'Je volgende oogst is dubbel']); },
  balletje(i, inzet) { inzet = +inzet; if (S.eur < inzet) return meld('Bart Jans: “Zonder inzet geen balletje.”'); const bal = Math.floor(Math.random() * 3), goed = bal === +i; S.eur += goed ? inzet * 2 : -inzet; tel('balletje'); if (goed) { tel('balletjewin'); feestje(60); } vriend('bartjans'); beker = { bal, i: +i, goed, t: goed ? kiesUit(['Hè? Hoe kan dat nou! Ik had hem er zelf níét onder gelegd!', 'Bart Jans is zo verbaasd dat de tafel omvalt.', 'Bart Jans betaalt uit en probeert je daarna je eigen geld terug te verkopen.']) : kiesUit(['Mis! Bart Jans is net zo verrast als jij.', 'Mis. Het balletje lag onder een ander bekertje. Of in een mouw. Bart zoekt nog.', 'Helaas! “Volgende keer beter,” zegt Bart, en laat per ongeluk alle balletjes vallen.']) }; klaar(); toon(['balletje'], true); },
  dag(i) { const q = S.dag?.q[+i]; if (!q || q.af || dagVoort(q) < q.doel) return; q.af = 1; const e = dagLoon(); S.eur += e; tel('dag'); let t = `Dagopdracht klaar: € ${geld(e)}`; if (S.dag.q.every((x) => x.af)) { S.reeks = S.reeksDag === dagNaam(-1) ? (S.reeks || 0) + 1 : 1; S.reeksDag = dagNaam(0); const b = e * 2; S.eur += b; t = `Alle drie af! Bonus van € ${geld(b)}`; feestje(140); } meld(t); klaar(); },
  order(i) { const o = S.orders[+i]; if (!o || (S.mat[o.k] || 0) < o.a) return meld(mistTekst([[o.k, o.a - (S.mat[o.k] || 0)]])); S.mat[o.k] -= o.a; S.eur += o.loon; vriend(o.w, 3); S.orders.splice(+i, 1); S.orderT = nu() + 15e3; tel('order'); meld(`${MENSEN[o.w].kort} betaalt € ${o.loon}. Bedankt!`); klaar(); },
  weg(i) { S.orders.splice(+i, 1); S.orderT = nu() + 15e3; klaar(); },
  feest() { const k = { aard: 10, vlees: 6 }, r = tekort(k); if (nu() < S.feestT) return meld('Iedereen ligt nog in de tent van het vorige feest'); if (r.length) return meld(mistTekst(r)); betaal(k); const a = 150 + I.bewoners * 15; S.eur += a; S.feestT = nu() + 18e4; tel('feest'); sluit(); feestje(260); for (const p of poppen) zeg(p, ['Proost!', 'POLONAISE!', 'Nog eentje dan.', 'Wie heeft mijn schoen?', 'Ik hou van jullie allemaal!'][Math.floor(Math.random() * 5)]); meld(`Wat een feest! Er wordt nog één broek vermist. De bar bracht € ${a} op.`); klaar(); },
  verplaats(id) { const o = lijst().find((e) => e.id === +id); if (o) startBouw(o.k, o); },
  sloop(id) { const l = lijst(), i = l.findIndex((e) => e.id === +id), o = l[i]; if (!o || o.eigen) return; if (o.bouw) return meld('Daar staat Herman nog op het dak'); if (o.big?.length) return meld('Verkoop eerst je varkens'); const a = terug(o); S.eur += a + Math.floor(huur(o)); l.splice(i, 1); sluit(); meld(`Weggehaald, € ${a} terug`); klaar(); },
  binnen: () => wissel('binnen'), buiten: () => wissel('buiten'),
  verbouw() { const k = VERBOUW[S.kamer + 1]; if (!k) return; const r = tekort(k, 'herman'); if (r.length) return meld(mistTekst(r)); betaal(k, 'herman'); S.kamer++; vriend('herman', 2); sluit(); feestje(50); klaar(); naarMidden(); },
  begin() { const nm = $('naam').value.trim(); if (!nm) { $('naam').focus(); $('naamfout').hidden = false; return; } if (laad() && !zeker) { zeker = true; $('begin').textContent = 'Je oude dorp verdwijnt. Toch beginnen?'; return; } maakKopie('wissel'); S = nieuw(nm.slice(0, 16), { h: '#f0c29b', k: HAAR[keuze.haar], s: keuze.stijl, shirt: SHIRT[keuze.shirt] }); start(); toon(['taken']); },
  verder() { const d = laad(), oudSpel = d && (d.spel || 1) < VERSIE; if (d) d.vorig = d.spel || 1; const k = d ? null : kopieen()[0]; S = d || (k && kopieInfo(k)); if (S) { start(); if (oudSpel) toon(['nieuws', d.vorig]); } else begin(); },
  terugzet(t) { const k = kopieen().find((e) => e.t === +t), d = k && kopieInfo(k); if (!d) return meld('Deze kopie is niet te openen'); bewaar(); maakKopie('wissel'); S = d; start(); meld('Je dorp is teruggezet'); },
  kies(w, i) { keuze[w] = +i; kiezer(); },
  code() { const t = $('code'); t.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); t.select(); (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(() => meld('Code gekopieerd'), () => meld('Kopieer de code uit het vak')); },
  laadcode() { try { const d = JSON.parse(decodeURIComponent(escape(atob($('code').value.trim())))); const n = herstel(d); if (!n) throw 0; bewaar(); maakKopie('wissel'); S = n; start(); meld('Dorp geladen'); } catch { meld('Deze code klopt niet'); } },
  wis() { bewaar(); maakKopie('wissel'); try { localStorage.removeItem(SLEUTEL); } catch { } speelt = false; begin(); },
};
const frietPrijs = () => S.dingen.some((o) => o.k === 'friettent') ? 7 : 5;
function gevolg(e) { const r = []; for (const [k, v] of Object.entries(e)) { if (k === 'eur') { const a = Math.max(-S.eur, v); S.eur += a; r.push(`${a < 0 ? '-' : '+'} € ${geld(Math.abs(a))}`); } else { const a = Math.max(0, Math.min(v, plek())); S.mat[k] = (S.mat[k] || 0) + a; r.push(`+ ${a} ${MAT[k].naam.toLowerCase()}${a < v ? ' (meer paste niet)' : ''}`); } } return r.join(' en ') || 'Helemaal niks'; }
function nieuwEvent() { if (S.ev || S.taak < 2) return; if (!S.evT) { S.evT = nu() + 12e3; return; } if (nu() < S.evT) return; const l = Object.keys(EVENT).filter((k) => open(EVENT[k].w) && !(S.evOud || []).includes(k)); if (!l.length) { S.evOud = []; return; } S.ev = kiesUit(l); klaar(); }
let race = null, beker = null;
const inzetten = () => S.taak >= 29 ? [100, 1000] : [10, 50], opvoerPrijs = (o) => Math.max(200, Math.round((GROEI.prijs[niv(o) - 1] * (DING[o.k].huur || 30)) / 100) * 10);
// Dagopdrachten
const dagNaam = (d) => { const [j, m, t] = new Date(nu()).toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' }).split('-').map(Number), x = new Date(Date.UTC(j, m - 1, t + d)); return `${x.getUTCFullYear()}-${x.getUTCMonth() + 1}-${x.getUTCDate()}`; };
const dagVoort = (q) => Math.max(0, Math.min(q.doel, (S.tel[q.k] || 0) - q.s)), reeksNu = () => [dagNaam(0), dagNaam(-1)].includes(S.reeksDag) ? S.reeks || 0 : 0;
const dagLoon = () => Math.round(Math.max(60, S.dag.loon || 0) * (1 + Math.min(10, reeksNu()) * .1));
function nieuweDag() { if (S.taak < 6 || S.dag?.d === dagNaam(0) || dagNr(S.dag?.d) > dagNr(dagNaam(0))) return; const l = DAG.filter((q) => S.taak >= q[3]), q = []; while (q.length < 3) { const [k, , doel] = l.splice(Math.floor(Math.random() * l.length), 1)[0]; q.push({ k, doel, s: S.tel[k] || 0 }); } S.dag = { d: dagNaam(0), q, loon: Math.round(I.min * 3) }; klaar(); }
const RAAK = ['stopt om te poepen', 'ziet een eikel', 'zwaait naar het publiek', 'loopt de verkeerde kant op', 'ligt op zijn rug', 'ruikt friet'];
function raceStap(dt) {
  if (!race?.bezig) return; race.t -= dt; if (race.t < 0) { race.t = .5; race.v = race.v.map(() => .35 + Math.random() * 1.5); if (Math.random() < .5) { const i = Math.floor(Math.random() * 4); race.v[i] = Math.random() < .3 ? -.4 : 0; race.roep = `${VARKENS[i]} ${kiesUit(RAAK)}!`; } }
  race.p = race.p.map((p, i) => Math.max(0, p + race.v[i] * dt * 15)); const m = Math.max(...race.p); if (m >= 100) { race.bezig = false; race.win = race.p.indexOf(m); const goed = race.win === race.op; race.roep = goed ? `${VARKENS[race.win]} wint! Je krijgt € ${race.inzet * 4}. Gijs huilt zachtjes.` : `${VARKENS[race.win]} wint. ${VARKENS[race.op]} zegt sorry. Gijs telt je geld.`; if (goed) { tel('racewin'); S.eur += race.inzet * 4; feestje(120); } klaar(); }
  if (blad?.[0] === 'race') { document.querySelectorAll('.baan i').forEach((e, i) => e.style.left = Math.min(100, race.p[i]) * .86 + '%'); if ($('raceroep')) $('raceroep').textContent = race.roep || 'En ze zijn weg!'; }
}
const terug = (o) => Math.floor(DING[o.k].kost.eur / 2);

/* ---------- Orders ---------- */
function nieuweOrder() {
  if (S.taak < 6 || S.orders.length >= 3 || nu() < S.orderT) return; const p = [['aard', 9, 24], ['biet', 8, 20]]; if (open('geert')) p.push(['vlees', 3, 8]); if (open('roy')) p.push(['specie', 4, 10]); if (open('ton')) p.push(['boods', 5, 15]); p.push(['hout', 6, 14]);
  const [k, a, b] = p[Math.floor(Math.random() * p.length)], ws = Object.keys(MENSEN).filter((w) => open(w) && !S.orders.some((o) => o.w === w) && !(MAT[k].door || ['william']).includes(w)); if (!ws.length) return;
  const n = a + Math.floor(Math.random() * (b - a)); S.orders.push({ w: ws[Math.floor(Math.random() * ws.length)], k, a: n, loon: Math.round((n * MAT[k].waarde * 1.7 + 8) * (S.taak >= 29 ? 2 : 1)) }); S.orderT = nu() + 15e3; klaar();
}

/* ---------- Schermen ---------- */
const kostRij = (kost, w) => `<span class="kost">${Object.entries(kost).map(([k, v]) => { const p = k === 'eur' ? prijs(v, w) : v, ok = k === 'eur' ? S.eur >= p : (S.mat[k] || 0) >= v; return `<b class="${ok ? '' : 'mis'}">${ic(k)}${p}</b>`; }).join('')}</span>`;
const knop = (a, t, c = '', x = '') => `<button data-a="${a}" class="${c}" ${x}>${t}</button>`;
const kop = (w) => portret(MENSEN[w].kijk, tintH(MENSEN[w].kleur, 1.55));
const harten = (w) => `<span class="harten" role="img" aria-label="Vriendschap ${hart(w)} van 5">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < hart(w) ? 'aan' : ''}">${ic('sfeer')}</i>`).join('')}</span>`;
function dingKaart(k) { const D = DING[k], ok = kan(k); const p = [D.sfeer && `+${String(D.sfeer).replace('.', ',')} sfeer`, D.gez && `+${D.gez} gezelligheid`, D.huur && !(k === 'huisje' && !S.dingen.some((o) => o.eigen)) && `€ ${D.huur} per minuut`].filter(Boolean).join(' · ');
  return `<button class="ding" data-a="bouw:${k}" ${ok ? '' : 'disabled'}><img src="${plaatje(k)}" alt=""><span><strong>${D.naam}</strong>${ok ? `${D.uit ? `<small>${D.uit}</small>` : ''}${p ? `<small class="plus">${p}</small>` : ''}${kostRij(D.kost, D.door)}` : `<small>Komt vrij bij opdracht ${Math.max(D.t || 0, MENSEN[D.door].vanaf) + 1}</small>`}</span></button>`; }
let bouwTab = 'herman';
const VEEG = `<button class="ding veeg" data-a="opruimen">${ic('kruis')}<span><strong>Bestrating weghalen</strong><small>Klinkers, tegels en grind. Je krijgt de helft terug.</small></span></button>`;
const teller = (t, einde) => `<span data-t="${t}">${einde}</span>`;
const duur = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)} uur ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}` : `${s} sec`; };
const VARKENSVG = '<svg viewBox="0 0 44 30" aria-hidden="true"><path d="M10 20h4v8h-4zM26 20h4v8h-4z" fill="#d9808f"/><path d="M5 14q-5-1-3-6" stroke="#d9808f" stroke-width="2" fill="none"/><ellipse cx="20" cy="15" rx="16" ry="10" fill="#f2a3b0"/><circle cx="34" cy="13" r="7.5" fill="#f2a3b0"/><path d="M28 8l2-7 5 5z" fill="#d9808f"/><ellipse cx="41" cy="14" rx="2.600" ry="3.600" fill="#d9808f"/><circle cx="35" cy="11" r="1.400" fill="#3a2226"/></svg>';
const BLAD = {
  bouwen() { const wie = Object.keys(MENSEN).filter((w) => Object.entries(DING).some(([, D]) => D.door === w && D.m === scene)); if (!wie.includes(bouwTab) || !open(bouwTab)) bouwTab = wie.find(open) || wie[0];
    return [scene === 'binnen' ? 'Inrichten' : 'Bouwen', `<div class="tabs">${wie.map((w) => `<button data-tab="${w}" class="tab ${w === bouwTab ? 'aan' : ''}" ${open(w) ? '' : 'disabled'}>${kop(w)}<span>${MENSEN[w].kort}</span></button>`).join('')}</div><div class="dingen">${bouwTab === 'wassenberg' ? VEEG : ''}${Object.keys(DING).filter((k) => DING[k].door === bouwTab && DING[k].m === scene).map(dingKaart).join('')}</div>${scene === 'binnen' && bouwTab !== 'herman' ? '' : ''}`]; },
  mensen() { return ['Mensen', `<div class="mensen">${Object.entries(MENSEN).map(([w, M]) => `<button data-a="blad:mens,${w}" ${open(w) ? '' : 'disabled'}>${kop(w)}<strong>${M.naam}</strong><small>${open(w) ? M.wat : 'Vanaf opdracht ' + (M.vanaf + 1)}</small>${open(w) ? harten(w) : ''}</button>`).join('')}</div>`]; },
  mens(w, z = 0) { const M = MENSEN[w]; let h = `<div class="praat">${kop(w)}<div><p class="ballon">${M.zegt[z]}</p>${harten(w)}<small>${hart(w) ? `${hart(w) * 3}% korting` : 'Word vrienden voor korting'}</small></div></div><div class="rij">${knop('klets:' + w, 'Praatje maken', 'licht')}</div>`;
    if (w === 'william') { h += '<h3>Verkopen</h3>' + ['aard', 'biet'].map((k) => { const a = S.mat[k] || 0; return `<div class="regel">${ic(k)}<span><strong>${MAT[k].naam}</strong><small>Je hebt er ${a}, € ${MAT[k].verkoop} per stuk</small></span><div class="duo">${a > 9 ? knop(`verkoop:${k},9`, '9×', 'licht', `aria-label="Verkoop 9 ${MAT[k].naam}"`) : ''}${knop('verkoop:' + k, a ? `Alles € ${geld(a * MAT[k].verkoop)}` : 'Niets', '', a ? '' : 'disabled')}</div></div>`; }).join(''); if (S.eur < 10) h += `<div class="regel">${ic('eur')}<span><strong>Blut?</strong><small>William helpt je op weg</small></span>${knop('leen', 'Vraag € 25')}</div>`; }
    const extra = (k, t, z, a, b, x = '') => `<div class="regel">${ic(k)}<span><strong>${t}</strong><small>${z}</small></span>${knop(a, b, '', x)}</div>`;
    if (w === 'herman') h += extra('druppel', 'Hebben jullie ook dorst?', 'Goed voor de vriendschap, slecht voor de waterpas', 'rondje', 'Rondje € 3');
    if (w === 'tieneke') h += extra('biet', 'Laat alles opschieten', 'Je gewassen en biggen zijn meteen volgroeid', 'opjagen', 'Hup! € 15');
    if (w === 'joep') h += extra('doos', 'Iets uit de aanhanger', 'Je weet pas wat het is als je betaald hebt', 'joep', 'Doe maar € 15');
    if (w === 'marijn') { const l = S.dingen.filter((o) => o.bouw); h += '<h3>Verbouwing opvoeren</h3>' + (l.length ? l.map((o) => extra('hamer', DING[o.k].naam, `Klaar over ${teller(o.bouw, duur(o.bouw - nu()))}`, 'opvoeren:' + o.id, o.op ? 'Is opgevoerd' : `€ ${geld(opvoerPrijs(o))}`, o.op ? 'disabled' : '')).join('') : '<p>Er wordt nu niks verbouwd. Tik op een gebouw om het te verbeteren, dan maakt Marijn het twee keer zo snel.</p>'); }
    if (w === 'ton' && !S.dingen.some((o) => o.k === 'coop')) h += extra('hamer', 'Nog geen Coop?', 'Herman bouwt de supermarkt voor je', 'blad:mens,herman', 'Naar Herman');
    if (w === 'marijn' && !S.dingen.some((o) => o.k === 'garage')) h += extra('hamer', 'Nog geen garage?', 'Herman bouwt Auto Service De Peel voor je', 'blad:mens,herman', 'Naar Herman');
    if (w === 'knoeris') h += extra('vlees', '10 stukken vlees opeten', `Geeft enorm veel energie. Je hebt ${S.mat.vlees || 0} stukken`, 'vreten', 'Aanvallen');
    if (w === 'poetje') h += extra('vuur', 'Fikkie stoken', `Kost 10 hout, je hebt er ${S.mat.hout || 0}. De as verdubbelt je volgende oogst`, 'fik', S.as ? 'As ligt klaar' : 'Aansteken', S.as ? 'disabled' : '');
    if (w === 'bartjans') h += extra('ster', 'Balletje-balletje', 'Bart weet zelf ook niet waar het ligt', 'blad:balletje', 'Meedoen');
    if (w === 'gijs') h += extra('vlees', 'De Grote Varkensrace', 'Zet speelgeld in op je favoriete varken', 'blad:race', 'Naar de baan');
    if (w === 'hennie') { const a = S.mat.aard || 0; h += extra('aard', 'Piepers voor de friet', `Je hebt er ${a}, Hennie betaalt € ${frietPrijs()} per stuk`, 'friet', a ? `Alles € ${geld(a * frietPrijs())}` : 'Niets', a ? '' : 'disabled'); }
    if (w === 'geert' || w === 'bart') { const r = S.dingen.reduce((a, o) => a + (o.big || []).filter(bigRijp).length, 0); h += `<h3>Varkens</h3><div class="regel">${ic('vlees')}<span><strong>Big kopen</strong><small>Kost ook ${BIG.voer} bieten voer (je hebt er ${S.mat.biet || 0})</small></span>${knop('big:' + w, `€ ${prijs(BIG.prijs, w)}`)}</div><div class="regel">${ic('eur')}<span><strong>Varken verkopen</strong><small>Volgroeid in je stal: ${r}. Prijs bij ${w === 'geert' ? 'Bart' : 'Geert'}: € ${varkenPrijs(w === 'geert' ? 'bart' : 'geert')}</small></span>${knop('varken:' + w, `Krijg € ${varkenPrijs(w)}`, '', r ? '' : 'disabled')}</div>`; }
    const ms = MATS.filter((k) => MAT[k].door?.includes(w)); if (ms.length) h += `<h3>Halen <small>nog ${plek()} plekken vrij</small></h3>` + ms.map((k) => { const p = prijs(MAT[k].v, w); return `<div class="regel">${ic(k)}<span><strong>${MAT[k].naam}</strong><small>€ ${p} per stuk, je hebt er ${S.mat[k] || 0}</small></span><div class="duo">${[1, 5, 10].map((a) => knop(`koop:${k},${a},${w}`, `${a}×`, '', `aria-label="Koop ${a} ${MAT[k].naam} voor € ${p * a}" ${S.eur >= p * a && plek() >= a ? '' : 'disabled'}`)).join('')}</div></div>`; }).join('');
    const ds = Object.keys(DING).filter((k) => DING[k].door === w); if (ds.length) h += `<h3>${w === 'herman' ? 'Laten bouwen' : 'Plaatsen'}</h3><div class="dingen">${w === 'wassenberg' ? VEEG : ''}${ds.map(dingKaart).join('')}</div>`; return [M.naam, h]; },
  event() { const E = EVENT[S.ev]; if (!E) return null; return [E.t, `<div class="praat">${kop(E.w)}<p class="ballon">${E.z}</p></div><div class="rij">${E.k.map((c, i) => knop('event:' + i, c[0], i ? 'licht' : '')).join('')}</div>`]; },
  afloop(w, z, x) { return ['En toen...', `<div class="praat">${kop(w)}<p class="ballon">${z}</p></div><p class="uitslag">${x}</p><div class="rij">${w === 'joep' && JOEP.some((j) => j[0] === z) ? knop('blad:mens,joep', 'Terug naar Joep', 'licht') : ''}${knop('sluit', 'Prima')}</div>`]; },
  race() { const b = race?.bezig; return ['De Grote Varkensrace', `<p class="ballon" id="raceroep">${race?.roep || (b ? 'En ze zijn weg!' : 'Kies je varken. Win je, dan krijg je vier keer je inzet terug.')}</p>${VARKENS.map((v, i) => `<div class="vrace ${b ? 'loopt' : ''}"><div class="vnaam"><strong>${v}</strong>${b ? (race.op === i ? '<b>Jouw varken</b>' : '') : `<span class="duo">${inzetten().map((a, j) => knop(`race:${i},${a}`, `€ ${geld(a)}`, j ? '' : 'licht', `aria-label="Zet ${a} euro op ${v}" ${S.eur < a ? 'disabled' : ''}`)).join('')}</span>`}</div><div class="baan"><i style="left:${Math.min(100, race?.p[i] || 0) * .86}%">${VARKENSVG}</i></div></div>`).join('')}`]; },
  balletje() { return ['Balletje-balletje', `<p class="ballon">${beker ? beker.t : 'Onder welk bekertje ligt het balletje? Raad je het goed, dan krijg je drie keer je inzet terug.'}</p>${beker ? `<p class="uitslag">${beker.goed ? 'Gewonnen!' : 'Verloren'}</p>` : ''}<div class="bekers">${[0, 1, 2].map((i) => `<div><svg viewBox="0 0 60 70" aria-hidden="true">${beker?.bal === i ? '<circle cx="30" cy="60" r="8" fill="#ffc93c"/>' : ''}<path d="M14 ${beker?.bal === i ? 2 : 14}h32l8 48H6z" fill="#d63a2f"/><path d="M11 ${beker?.bal === i ? 20 : 32}h38l1.500 8h-41z" fill="#fff6e6"/></svg>${inzetten().map((a, j) => knop(`balletje:${i},${a}`, `€ ${geld(a)}`, j ? '' : 'licht', `aria-label="Bekertje ${i + 1}, inzet ${a} euro" ${S.eur < a ? 'disabled' : ''}`)).join('')}</div>`).join('')}</div>`]; },
  nieuws(van = 1) { return ['Er is flink verbouwd!', `<p>Je dorp is veilig meegekomen. Dit is er nieuw:</p>${Object.keys(NIEUWS).filter((v) => +v > van).flatMap((v) => NIEUWS[v]).map((t) => `<p class="nieuws">${ic('ster')}<span>${t}</span></p>`).join('')}<div class="rij">${knop('blad:taken', 'Laat zien')}</div>`]; },
  opslag() { return ['Opslag', `<div class="meter"><i style="width:${Math.min(100, totaal() / I.opslag * 100)}%"></i></div><p>${totaal()} van ${I.opslag} plekken in gebruik.</p>${MATS.map((k) => `<div class="regel">${ic(k)}<span><strong>${MAT[k].naam}</strong><small>${(MAT[k].door || ['william']).map((w) => MENSEN[w].kort).join(' en ')}</small></span><b class="aantal">${S.mat[k] || 0}</b>${MAT[k].door && S.mat[k] ? knop('dump:' + k, `Weg voor € ${geld(Math.floor(S.mat[k] * MAT[k].v / 2))}`, 'licht') : ''}</div>`).join('')}<div class="rij">${open('topslag') ? knop('bouw:container', 'Container van Topslag, € ' + prijs(120, 'topslag')) : ''}</div>`]; },
  taken() { const T = TAAK[S.taak]; let h = ''; if (T) { const c = Math.min(T.doel, T.tel(S, I)), af = c >= T.doel; h = `<div class="praat">${kop(T.w)}<div><strong>${T.t}</strong><p class="ballon">${T.z}</p></div></div><div class="meter"><i style="width:${c / T.doel * 100}%"></i></div><div class="regel"><span>${c} van ${T.doel} gedaan</span><b class="kost">${ic('eur')}${geld(T.loon)}</b></div><div class="rij">${af ? knop('taak', `Haal € ${geld(T.loon)} op`) : knop(`blad:mens,${T.bij || T.w}`, 'Naar ' + MENSEN[T.bij || T.w].kort, 'licht') + knop('sluit', 'Aan de slag')}</div>`; } else h = '<p>Alle opdrachten zijn af. Je bent officieel burgemeester van Odiliapeel City. Elke dag staan er nieuwe dagopdrachten klaar.</p>';
    if (S.dag) h += `<h3>Vandaag <small>${reeksNu() ? `${reeksNu()} ${reeksNu() === 1 ? 'dag' : 'dagen'} op rij, ${Math.min(10, reeksNu()) * 10}% extra` : 'Alle drie af geeft een bonus'}</small></h3>` + S.dag.q.map((q, i) => { const c = dagVoort(q), D = DAG.find((e) => e[0] === q.k); return `<div class="regel">${ic('ster')}<span><strong>${D ? D[1] : 'Dagopdracht'}</strong><small>${q.af ? 'Klaar voor vandaag' : `${c} van ${q.doel}`}</small></span>${q.af ? '' : knop('dag:' + i, `€ ${geld(dagLoon())}`, '', c >= q.doel ? '' : 'disabled')}</div>`; }).join('');
    h += `<h3>Bestellingen</h3>${S.orders.length ? S.orders.map((o, i) => `<div class="regel best">${kop(o.w)}<span><strong>${MENSEN[o.w].kort} zoekt ${o.a} ${MAT[o.k].naam.toLowerCase()}</strong><small>Je hebt er ${S.mat[o.k] || 0}</small></span><div class="duo">${knop('weg:' + i, ic('kruis'), 'licht', 'aria-label="Afwijzen"')}${knop('order:' + i, `€ ${o.loon}`, '', (S.mat[o.k] || 0) >= o.a ? '' : 'disabled')}</div></div>`).join('') : `<p>${S.taak < 6 ? 'Zodra je huis en je erf staan, komen er bestellingen binnen.' : 'Er komt zo weer een bestelling binnen.'}</p>`}`; return ['Opdrachten', h]; },
  fase(i) { const F = FASE[i], nw = Object.entries(MENSEN).filter(([, M]) => M.vanaf >= FASE[i - 1][1] + 1 && M.vanaf <= F[1]); return [i === FASE.length - 1 ? 'Odiliapeel City!' : `Nieuwe rang: ${F[0]}`, `<p>${i === FASE.length - 1 ? `${esc(S.naam)}, van een lege kavel naar een echte stad. Heel Odiliapeel is trots op je. Tieneke wist het natuurlijk al.` : `${i === 7 ? 'Je dorp is compleet! Maar nu begint hoofdstuk 2 pas: op naar Odiliapeel City. ' : ''}Je grond is gegroeid naar ${F[2]} bij ${F[2]} tegels.`}</p>${nw.length ? `<h3>Nieuw in het dorp</h3><div class="mensen">${nw.map(([w, M]) => `<button data-a="blad:mens,${w}">${kop(w)}<strong>${M.naam}</strong><small>${M.wat}</small></button>`).join('')}</div>` : ''}<div class="rij">${knop('blad:taken', 'Verder')}</div>`]; },
  akker(id) { const o = S.dingen.find((e) => e.id === +id); if (!o) return null; if (rijp(o)) return ['Akker', `<p>De ${MAT[o.gewas].naam.toLowerCase()} zijn klaar.</p><div class="rij">${knop('oogst:' + id, 'Oogst dit veld', 'licht')}${knop('oogst:alle', 'Oogst alles')}</div>`]; if (o.gewas) return ['Akker', `<p>${MAT[o.gewas].naam} groeien, klaar over ${teller(o.s + o.d, duur(o.s + o.d - nu()))}.</p>${beheer(o)}`]; const leeg = S.dingen.filter((e) => e.k === 'akker' && !e.gewas).length;
    return ['Akker poten', Object.entries(GEWAS).map(([k, G]) => `<div class="regel">${ic(k)}<span><strong>${MAT[k].naam}</strong><small>€ ${G.zaad} per veld, ${G.oogst} stuks in ${duur(plantTijd(k))}</small></span><div class="duo">${knop(`poot:${k},${id}`, 'Dit veld', leeg > 1 ? 'licht' : '')}${leeg > 1 ? knop(`poot:${k},alle`, `Alle ${leeg}`) : ''}</div></div>`).join('') + (I.putten ? '' : '<p>Met een put van Walter groeit alles twee keer zo snel.</p>') + beheer(o)]; },
  stal(id) { const o = S.dingen.find((e) => e.id === +id); if (!o) return null; return ['Varkensstal', `${o.big.length ? o.big.map((b, i) => `<div class="regel">${ic('vlees')}<span><strong>Varken ${i + 1}</strong><small>${bigRijp(b) ? 'Volgroeid, klaar voor verkoop' : 'Klaar over ' + teller(b.s + BIG.tijd * 1000, duur(b.s + BIG.tijd * 1000 - nu()))}</small></span></div>`).join('') : '<p>De stal is leeg. Haal een big bij Geert of Bart.</p>'}<p>${stalMax(o) - o.big.length} plekken vrij. Vergelijk de prijzen, ze wisselen elke paar minuten.</p><div class="rij">${knop('blad:mens,geert', 'Geert biedt € ' + varkenPrijs('geert'))}${knop('blad:mens,bart', 'Bart biedt € ' + varkenPrijs('bart'))}</div>${beheer(o)}`]; },
  tent(id) { const o = S.dingen.find((e) => e.id === +id); if (!o) return null; return ['Feesttent', `<p>Een dorpsfeest brengt € ${150 + I.bewoners * 15} op. Je hebt nodig:</p>${kostRij({ aard: 10, vlees: 6 })}${nu() < S.feestT ? `<p>Volgend feest over ${teller(S.feestT, duur(S.feestT - nu()))}.</p>` : ''}<div class="rij">${knop('feest', 'Start het feest', '', nu() < S.feestT ? 'disabled' : '')}</div>${beheer(o)}`]; },
  eigen() { const v = VERBOUW[S.kamer + 1]; return [`Huis van ${esc(S.naam)}`, `<p>Gezelligheid ${Math.floor(I.gez)}. Dat geeft ${Math.min(150, Math.floor(I.gez))}% extra inkomsten in je hele dorp.</p>${v ? `<div class="regel">${ic('hamer')}<span><strong>Huis vergroten</strong><small>Kamer van ${KAMER[S.kamer]} naar ${KAMER[S.kamer + 1]} tegels</small>${kostRij(v, 'herman')}</span>${knop('verbouw', 'Vergroten')}</div>` : ''}<div class="rij">${scene === 'buiten' ? knop('draaiom:' + S.dingen.find((o) => o.eigen).id, 'Draai', 'licht') + knop('verplaats:' + S.dingen.find((o) => o.eigen).id, 'Verplaats', 'licht') + knop('binnen', 'Naar binnen') : knop('buiten', 'Naar buiten')}</div>`]; },
  ding(id) { const o = lijst().find((e) => e.id === +id); if (!o) return null; const D = DING[o.k]; let h = `<div class="groot"><img src="${plaatje(o.k, niv(o), o.r || 0)}" alt=""></div>${D.uit ? `<p>${D.uit}</p>` : ''}`;
    if (o.k === 'put') h += `<p>Je ${I.putten === 1 ? 'put geeft' : `${I.putten} putten geven`} water aan ${I.putten * 4} huizen.</p>`;
    if (D.wonen) h = `<div class="groot"><img src="${plaatje(o.k, niv(o), o.r || 0)}" alt=""></div>` + (o.mist === 'druppel' ? '<p class="let">Er woont nog niemand: er is te weinig water. Laat Walter nog een put slaan.</p>' : o.mist ? `<p class="let">Er woont nog niemand: het dorp heeft ${o.nodig} sfeer nodig en je hebt er ${Math.floor(I.sfeer)}. Plant bomen of leg bestrating.</p>` : `<p>Hier wonen ${D.wonen + niv(o) - 1} mensen.</p>`); if (D.huur && !o.mist) h += `<p>Brengt € ${geld(Math.round(perMin(o) * I.bonus))} per minuut op, tot maximaal een uur.</p>`; return [D.naam, h + beheer(o)]; },
  meer() { return ['Meer', `<h3>Zo werkt het</h3><p>Sleep om rond te kijken, knijp om te zoomen. Tik op een gebouw, akker of persoon om er iets mee te doen. Elk huis vraagt water en sfeer voordat er mensen komen wonen.</p><h3>Bewaren</h3><p>${opslagOk ? 'Je dorp wordt op dit apparaat bewaard.' : 'Bewaren lukt niet in deze browser. Kopieer je code hieronder.'} Met een code neem je het mee naar een ander apparaat.</p><textarea id="code" rows="3" aria-label="Dorpscode" placeholder="Plak hier een dorpscode"></textarea><div class="rij">${knop('laadcode', 'Laad code', 'licht')}${knop('code', 'Kopieer mijn code')}</div>${kopieen().length ? `<h3>Eerdere versies van je dorp</h3><p>Het spel maakt zelf kopieën, ook vóór elke update.</p>${kopieen().map((k) => { const d = kopieInfo(k); return d ? `<div class="regel"><span><strong>${wanneer(k.t)}</strong><small>${KOPIES[k.soort][0]}, ${esc(d.naam)}, opdracht ${Math.min(d.taak + 1, TAAK.length)}</small></span>${knop('blad:terug,' + k.t, 'Bekijk', 'licht')}</div>` : ''; }).join('')}` : ''}<h3>Opnieuw beginnen</h3><div class="rij">${knop('blad:wis', 'Nieuw dorp', 'licht')}</div>`]; },
  terug(t) { const k = kopieen().find((e) => e.t === +t), d = k && kopieInfo(k); return d ? ['Deze versie terugzetten?', `<p>Het dorp van ${esc(d.naam)} van ${wanneer(k.t)}: € ${geld(d.eur)} en ${d.dingen.length} dingen op de kaart.</p><p>Van je huidige dorp maakt het spel eerst een kopie, dus je kunt altijd weer terug.</p><div class="rij">${knop('terugzet:' + k.t, 'Zet terug')}${knop('blad:meer', 'Nee, laat maar', 'licht')}</div>`] : null; },
  wis() { return ['Nieuw dorp beginnen?', `<p>Je begint met een lege kavel. Je huidige dorp vind je nog een tijdje terug bij Meer, onder Eerdere versies.</p><div class="rij">${knop('wis', 'Ja, begin opnieuw', 'licht')}${knop('sluit', 'Nee, houd mijn dorp')}</div>`]; },
};
function groeiBlok(o) {
  if (!DING[o.k].groei || o.eigen) return ''; const n = niv(o), D = DING[o.k], sterren = `<span class="sterren" role="img" aria-label="Niveau ${n} van 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'aan' : ''}">${ic('ster')}</i>`).join('')}</span>`;
  if (o.bouw) return `<h3>Niveau ${n}</h3>${sterren}<p>Herman bouwt aan niveau ${n + 1}, klaar over ${teller(o.bouw, duur(o.bouw - nu()))}.</p>${open('marijn') && !o.op ? `<div class="rij">${knop('opvoeren:' + o.id, `Marijn: 2× zo snel, € ${geld(opvoerPrijs(o))}`)}</div>` : ''}`;
  const k = groeiKost(o); if (!k) return `<h3>Niveau 5</h3>${sterren}<p>Hoger kan niet. Dan zitten de straaljagers erin.</p>`;
  const winst = [D.huur && `€ ${geld(Math.round(D.huur * GROEI.huur[n] * I.bonus))} per minuut`, D.wonen && 'een bewoner erbij', D.opslag && `${D.opslag} plekken erbij`, o.k === 'stal' && '2 varkens erbij'].filter(Boolean).join(' en ');
  return S.taak < 12 ? '' : `<h3>Niveau ${n}</h3>${sterren}<div class="regel">${ic('hamer')}<span><strong>Naar niveau ${n + 1}</strong><small>${winst}, duurt ${duur(GROEI.tijd[n - 1] * 1000)}</small>${kostRij(k, 'herman')}</span>${knop('groei:' + o.id, 'Verbeteren')}</div>`;
}
function beheer(o) { return groeiBlok(o) + `<div class="rij onder">${o.eigen ? '' : knop('sloop:' + o.id, `Haal weg, € ${terug(o)} terug`, 'licht')}${richtingen(o.k) > 1 ? knop('draaiom:' + o.id, 'Draai', 'licht') : ''}${knop('verplaats:' + o.id, 'Verplaats', 'licht')}</div>`; }
function toon(b, houd) { if (modus) { modus = null; document.body.classList.remove('bouwt'); } const r = BLAD[b[0]](...b.slice(1)); if (!r) return sluit(); const code = houd && b[0] === 'meer' ? $('code')?.value : ''; const sc = $('inhoud').scrollTop, tb = $('inhoud').querySelector('.tabs')?.scrollLeft; blad = b; $('bladkop').textContent = ''; $('bladkop').innerHTML = r[0]; $('inhoud').innerHTML = r[1].replace(/€ (?=\d)/g, '€\u00a0'); $('blad').hidden = false; $('inhoud').scrollTop = houd ? sc : 0; const t = $('inhoud').querySelector('.tabs'); if (t && tb) t.scrollLeft = tb; if (code) $('code').value = code; if (!houd) $('bladkop').focus({ preventScroll: true }); }
function sluit() { blad = null; $('blad').hidden = true; }
function balk() {
  $('b-eur').textContent = geld(S.eur); $('b-mens').textContent = I.bewoners; $('b-sfeer').textContent = Math.floor(I.sfeer); $('b-doos').textContent = `${totaal()}/${I.opslag}`; $('b-doos').parentNode.classList.toggle('vol', plek() < 3);
  $('dorp').textContent = `${FASE[fase()][0]} van ${S.naam}`; const T = TAAK[S.taak]; $('taak').hidden = !T; if (T) { const c = Math.min(T.doel, T.tel(S, I)), html = kop(T.w); if ($('taakkop').dataset.w !== T.w) { $('taakkop').innerHTML = html; $('taakkop').dataset.w = T.w; } $('taaktxt').textContent = c >= T.doel ? 'Klaar! Haal je beloning' : T.t; $('taaktel').textContent = `${c}/${T.doel}`; }
  const kl = S.orders.length + (S.dag?.q.filter((q) => !q.af && dagVoort(q) >= q.doel).length || 0); $('orders').textContent = kl || ''; $('orders').hidden = !kl; $('n-bouw').textContent = scene === 'binnen' ? 'Inrichten' : 'Bouwen'; $('huisknop').hidden = !S.dingen.some((o) => o.eigen); $('n-huis').textContent = scene === 'binnen' ? 'Buiten' : 'Binnen'; knoppen();
}
function knoppen() { $('f-event').hidden = !S.ev; if (S.ev) { const w = EVENT[S.ev].w; if ($('f-event').dataset.w !== S.ev) { $('f-event').dataset.w = S.ev; $('f-event').innerHTML = kop(w) + `<span>${EVENT[S.ev].t}</span>`; } } const r = S.dingen.filter((o) => o.k === 'akker' && rijp(o)).length, h = Math.floor(kasHuur()); $('f-oogst').hidden = !r; $('f-oogst').lastElementChild.textContent = `Oogst ${r}`; $('f-innen').hidden = h < 5; $('f-innen').lastElementChild.textContent = `Haal € ${geld(h)} op`; }

/* ---------- Poppetjes ---------- */
const vrij = (x, y) => { const n = veld(); return x >= 0 && y >= 0 && x < n && y < n && !vol[y * n + x]; };
function vrijePlek() { const n = veld(); for (let i = 0; i < 200; i++) { const x = Math.floor(Math.random() * n), y = Math.floor(Math.random() * n); if (vrij(x, y)) return [x, y]; } for (let i = 0; i < n * n; i++) if (!vol[i]) return [i % n, Math.floor(i / n)]; return [0, 0]; }
const varkenKijk = {}; function vangVarken(p) { const a = 5 + Math.floor(Math.random() * 11); S.eur += a; tel('gevangen'); meld(kiesUit(['Hebbes! Het varken had', 'Het varken geeft zich over en betaalt', 'Gevangen met een snoekduik. Vindersloon:']) + ` € ${a}`); [p.x, p.y] = vrijePlek(); p.nx = p.x; p.ny = p.y; p.pad = []; klaar(); }
function maakPop(e) { const [x, y] = vrijePlek(); return { x, y, nx: x, ny: y, pad: [], wacht: Math.random() * 4, f: Math.random() * 9, ...e }; }
function vulPoppen() {
  const oud = poppen; poppen = []; if (bezoek) poppen.push(maakPop({ naam: S.naam, kijk: S.kijk })); if (scene === 'binnen') return; for (const w of Object.keys(MENSEN)) if (open(w)) poppen.push(oud.find((p) => p.w === w) || maakPop({ w, kijk: MENSEN[w].kijk }));
  if (S.taak >= 6) poppen.push(oud.find((p) => p.varken) || maakPop({ varken: 1, kijk: varkenKijk }));
  const r = Math.min(10, I.bewoners - 1); for (let i = 0; i < r; i++) poppen.push(oud.find((p) => p.i === i) || maakPop({ i, kijk: { h: ['#f0c29b', '#8d5a3a', '#e8b48c', '#c68a5e'][i % 4], k: HAAR[(i * 3) % 5], s: 1 + i % 3, shirt: SHIRT[(i * 2 + 1) % 6] } }));
}
const kiesUit = (l) => l[Math.floor(Math.random() * l.length)];
function roep(p) { // wie 'roept' heeft staan, roept meestal de vaste kreet
  if (MENSEN[p.w]?.roept) return Math.random() < .7 ? MENSEN[p.w].zegt[0] : kiesUit(PRAAT); return kiesUit(PRAAT);
}
function zeg(p, t) { p.zegt = t; p.zt = performance.now() + 3500; }
function route(p, x, y) { // kortste route over vrije tegels
  const n = veld(), s = Math.round(p.y) * n + Math.round(p.x), e = y * n + x, van = { [s]: -1 }, rij = [s]; while (rij.length) { const c = rij.shift(); if (c === e) break; const a = c % n, b = Math.floor(c / n); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (vrij(a + i, b + j)) { const k = (b + j) * n + a + i; if (!(k in van)) { van[k] = c; rij.push(k); } } }
  if (!(e in van)) return; const pad = []; for (let c = e; c !== s; c = van[c]) pad.unshift([c % n, Math.floor(c / n)]); p.pad = pad;
}
function stap(p, dt, zelf) {
  p.f += dt; const dx = p.nx - p.x, dy = p.ny - p.y, l = Math.hypot(dx, dy), v = zelf ? 4 : p.varken ? 2.2 : 1.2; if (l > .02) { const m = Math.min(l, v * dt); p.x += dx / l * m; p.y += dy / l * m; p.loopt = true; return; } p.x = p.nx; p.y = p.ny; if (p.pad.length) { const [a, b] = p.pad.shift(); if (vrij(a, b)) { p.nx = a; p.ny = b; } else p.pad = []; return; } p.loopt = false; if (zelf || rust.matches) return;
  p.wacht -= dt; if (p.wacht < 0) { p.wacht = Math.random() < .3 ? 2 + Math.random() * 5 : 0; const n = veld(), o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [p.x + i, p.y + j]).filter(([a, b]) => vrij(a, b)), w = o.filter(([a, b]) => pave[b * n + a] && !(a === p.vx && b === p.vy)), k = w.length && Math.random() < .85 ? w : o; if (k.length) { [p.vx, p.vy] = [p.x, p.y]; [p.nx, p.ny] = k[Math.floor(Math.random() * k.length)]; } if (!p.varken && Math.random() < .08) zeg(p, roep(p)); }
}

/* ---------- Tekenen ---------- */
const RAND = 7;
function tekenGrond() { // vaste ondergrond in een buffer
  const n = veld(), t = n + RAND * 2, s = Math.min(2, 4000 / (t * 64)), c = grondBuf?.c || document.createElement('canvas'); c.width = t * 64 * s; c.height = (t * 32 + 40) * s; g = c.getContext('2d'); g.setTransform(s, 0, 0, s, t * 32 * s, RAND * 32 * s); g.imageSmoothingEnabled = true;
  if (scene === 'binnen') {
    const m = '#f2dcb8'; vlak([[0, 0, 0], [n, 0, 0], [n, 0, 2.6], [0, 0, 2.6]], m); vlak([[0, 0, 0], [0, n, 0], [0, n, 2.6], [0, 0, 2.6]], tint('#f2dcb8', .88)); vlak([[0, 0, 0], [n, 0, 0], [n, 0, .16], [0, 0, .16]], '#fffaf0'); vlak([[0, 0, 0], [0, n, 0], [0, n, .16], [0, 0, .16]], '#e6dfd0');
    for (let x = 1; x + 1.2 < n; x += 3) { voor(0, x, x + 1.4, .95, 2.1, '#fffaf0'); voor(0, x + .08, x + 1.32, 1.03, 2.02, '#9ed7ea'); voor(0, x + .08, x + 1.32, 1.03, 1.3, '#8cc152'); voor(0, x + .67, x + .73, 1, 2.05, '#fffaf0'); }
    zij(0, n - 2, n - 1, 0, 1.9, '#fffaf0'); zij(0, n - 1.92, n - 1.08, 0, 1.82, '#2f6b4a'); zij(0, 1.2, 2.4, 1, 1.9, '#b5793f'); zij(0, 1.28, 2.32, 1.08, 1.82, '#8cc152'); zij(0, 1.28, 2.32, 1.45, 1.82, '#9ed7ea');
    for (let i = 0; i < n * 2; i++) { vloer(0, i / 2, n, .5, i % 2 ? '#c2894f' : '#b97f46'); g.strokeStyle = '#a56d38'; g.lineWidth = 1; for (let k = (i % 3); k < n; k += 3) lijn([k, i / 2, 0], [k, i / 2 + .5, 0]); } vlak([[0, n, 0], [n, n, 0], [n, n, -.3], [0, n, -.3]], '#7a4d27'); vlak([[n, 0, 0], [n, n, 0], [n, n, -.3], [n, 0, -.3]], '#5e3a1c');
  } else {
    const a = -RAND, L = t; vloer(a, a, L, L, '#79b04a'); for (let i = 0; i < 5; i++) { vloer(n + .6 + i, a, .5, L, i % 2 ? '#c9b458' : '#d8c56b'); } for (let i = 0; i < 6; i++) vloer(0, n + .6 + i, n, .45, i % 2 ? '#5d9a3e' : '#8a6a42');
    vloer(-3, a, 2, L, '#6c7379'); vloer(-3.25, a, .25, L, '#a9b0a0'); vloer(-1, a, .25, L, '#a9b0a0'); for (let y = a; y < a + L; y += 1.5) vloer(-2.06, y, .12, .7, '#f4f4ee');
    vloer(-.08, -.08, n + .16, n + .16, '#5f933a'); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) vloer(x, y, 1, 1, (x + y) % 2 ? '#93c95a' : '#8bc153');
    for (let i = 0; i < n * n; i++) { const [x, y] = iso((i * 7.31) % n, (i * 3.77) % n); g.fillStyle = i % 9 ? '#7db348' : '#ffe27a'; g.fillRect(x, y, 2, i % 9 ? 3 : 2); }
  }
  for (const o of lijst()) if (DING[o.k].grond || DING[o.k].plat) { const sp = sprite(o.k, '', o.r), [x, y] = iso(o.x, o.y); g.drawImage(sp.c, x + sp.x, y + sp.y, sp.w, sp.h); }
  grondBuf = { c, x: -t * 32, y: -RAND * 32, w: c.width / s, h: c.height / s }; vuil = false;
}
function variant(o) { if (o.k === 'akker') return o.gewas ? `${o.gewas}-${rijp(o) ? 2 : nu() - o.s > o.d * .4 ? 1 : 0}` : ''; if (o.k === 'stal') return `${Math.min(8, o.big.length)}-${Math.min(8, o.big.filter(bigRijp).length)}`; return ''; }
function bubbel(x, y, k) { q.fillStyle = '#fff'; q.beginPath(); q.arc(x, y, 12, 0, 7); q.moveTo(x - 4, y + 10); q.lineTo(x, y + 18); q.lineTo(x + 4, y + 10); q.fill(); const i = icoon(k); if (i.complete) q.drawImage(i, x - 8, y - 8, 16, 16); }
const icBuf = {}; function icoon(k) { if (!icBuf[k]) { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24">${IC[k]}</svg>`); icBuf[k] = i; } return icBuf[k]; }
function ballon(x, y, t) {
  q.font = '700 11px Nunito,sans-serif'; const r = ['']; for (const w of t.split(' ')) { const k = r.length - 1; if (r[k] && q.measureText(r[k] + ' ' + w).width > 130) r.push(w); else r[k] = (r[k] + ' ' + w).trim(); }
  const w = Math.max(...r.map((e) => q.measureText(e).width)) + 16, h = r.length * 13 + 8; q.fillStyle = '#fff'; q.beginPath(); q.roundRect(x - w / 2, y - h, w, h, 9); q.moveTo(x - 4, y - 1); q.lineTo(x, y + 5); q.lineTo(x + 4, y - 1); q.fill(); q.fillStyle = '#17352b'; q.textAlign = 'center'; r.forEach((e, i) => q.fillText(e, x, y - h + 14 + i * 13));
}
const BOMEN = []; for (let i = 0; i < 46; i++) BOMEN.push([(i * 5.77) % 1, (i * 3.31) % 1, i % 3 ? 'eik' : 'berk']);
let laatst = 0, tik = 0;
function frame(tm) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (tm - laatst) / 1000); laatst = tm; if (!W) return; if (vuil) tekenGrond();
  raceStap(dt); const n = veld(), t = tm / 1000; if (ik && speelt) stap(ik, dt, true); for (const p of poppen) stap(p, dt);
  q.setTransform(DPR, 0, 0, DPR, 0, 0); q.fillStyle = scene === 'binnen' ? '#24443a' : '#79b04a'; q.fillRect(0, 0, W, H); q.translate(W / 2, H / 2); q.scale(cam.z, cam.z); q.translate(-cam.x, -cam.y); q.drawImage(grondBuf.c, grondBuf.x, grondBuf.y, grondBuf.w, grondBuf.h);
  const V = [];
  for (const o of lijst()) { const D = DING[o.k]; if (D.grond || D.plat || (modus?.o === o)) continue; const [w, d] = maat(o); V.push([o.x + o.y + (w + d) / 2, 0, o]); }
  for (const p of poppen) V.push([p.x + p.y + 1.02, 1, p]); if (ik && speelt) V.push([ik.x + ik.y + 1.03, 1, ik]);
  if (scene === 'buiten') { for (const [a, b, k] of BOMEN) { const s = a < .3 ? [-6.5 + b * 2.6, a / .3 * (n + 10) - 5] : [(a - .3) / .7 * (n + 8) - .5, -6 + b * 4.6]; V.push([s[0] + s[1] + 1, 2, k, s]); }
    if (!rust.matches) { if (!bus || bus.y > n + 7) bus = { y: -14 - Math.random() * 20, w: Object.keys(MENSEN)[Math.floor(Math.random() * Object.keys(MENSEN).length)] }; bus.y += dt * 3.2; if (bus.y > -7) V.push([bus.y - 2 + 1.3, 3, bus]); } }
  V.sort((a, b) => a[0] - b[0]);
  for (const [, s, o, e] of V) {
    if (s === 0) { const sp = sprite(o.k, variant(o), o.r, niv(o)), [x, y] = iso(o.x, o.y); if (o.scheef) { const [w, d] = maat(o), [a, b] = iso(o.x + w / 2, o.y + d / 2); q.save(); q.translate(a, b); q.rotate(o.scheef * .1); q.drawImage(sp.c, x - a + sp.x, y - b + sp.y, sp.w, sp.h); q.restore(); } else q.drawImage(sp.c, x + sp.x, y + sp.y, sp.w, sp.h); }
    else if (s === 1) { const [x, y] = iso(o.x + .5, o.y + .5); if (o.varken) { g = q; varken(o.x + .5, o.y + .5 - (o.loopt ? Math.abs(Math.sin(o.f * 12)) * .06 : 0), 1); } else pop(q, x, y, o.kijk, o.f, o.loopt, o === ik); }
    else if (s === 2) { const sp = sprite(o), [x, y] = iso(...e); q.drawImage(sp.c, x + sp.x, y + sp.y, sp.w, sp.h); }
    else { g = q; const x = -2.9, y = o.y, c = MENSEN[o.w].kleur; blok(x, y, .12, .75, 1.5, .62, c); blok(x + .02, y + 1.5, .12, .71, .45, .42, tintH(c, .9)); voor(y + 1.96, x + .08, x + .66, .3, .5, '#bfe6f0'); for (const z of [.3, 1.5]) { const [a, b] = iso(x + .75, y + z, .1); q.fillStyle = '#23282c'; q.beginPath(); q.ellipse(a, b, 4, 5, 0, 0, 7); q.fill(); } const [a, b] = iso(x + .76, y + 1.42, .32); q.save(); q.transform(1, -.5, 0, 1, a, b); q.fillStyle = '#fff'; q.font = '7px "Lilita One",sans-serif'; q.textAlign = 'left'; q.fillText(MENSEN[o.w].kort, 0, 0, 43); q.restore(); }
  }
  // tekens boven gebouwen en namen
  const zw = rust.matches ? 0 : Math.sin(t * 3) * 2;
  if (!modus && !bezoek) for (const o of lijst()) { const [w, d] = maat(o), D = DING[o.k], k = o.bouw ? 'hamer' : o.k === 'akker' ? (rijp(o) ? o.gewas : '') : D.wonen && !o.eigen && o.mist ? o.mist : D.huur && huur(o) >= 5 ? 'eur' : o.big?.some(bigRijp) ? 'vlees' : ''; if (k && speelt) { const [x, y] = iso(o.x + w / 2, o.y + d / 2, hoog(o) * .9); bubbel(x, y - 12 + zw, k); } }
  for (const p of poppen.concat(ik && speelt ? [ik] : [])) { const [x, y] = iso(p.x + .5, p.y + .5); if (p.w || p.naam) { const nm = p.naam || MENSEN[p.w].kort; q.font = '800 9px Nunito,sans-serif'; q.textAlign = 'center'; q.lineWidth = 3; q.strokeStyle = '#17352b'; q.lineJoin = 'round'; q.strokeText(nm, x, y + 12); q.fillStyle = '#fff'; q.fillText(nm, x, y + 12); } }
  for (const p of poppen) if (p.zt > tm) { const [x, y] = iso(p.x + .5, p.y + .5); ballon(x, y - 38, p.zegt); }
  if (modus) { const D = DING[modus.k], [w, d] = modus.r % 2 ? [D.d, D.w] : [D.w, D.d]; g = q; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = .8; lijn([x, y, 0], [x + 1, y, 0]); lijn([x, y, 0], [x, y + 1, 0]); }
    if (modus.weg) { for (const o of S.dingen) if (DING[o.k].grond) vloer(o.x + .08, o.y + .08, .84, .84, 'rgba(214,58,47,.45)'); } else if (!D.reeks || modus.o || muisOp) { const ok = past(modus.k, modus.x, modus.y, modus.r, modus.o); vloer(modus.x, modus.y, w, d, ok ? 'rgba(255,255,255,.6)' : 'rgba(214,58,47,.7)'); const sp = sprite(modus.k, modus.o ? variant(modus.o) : modus.k === 'stal' ? '0-0' : '', modus.r, modus.o ? niv(modus.o) : 1), [x, y] = iso(modus.x, modus.y); q.globalAlpha = .85; q.drawImage(sp.c, x + sp.x, y + sp.y, sp.w, sp.h); q.globalAlpha = 1; } }
  teksten = teksten.filter((e) => tm - e.s < 1300); for (const e of teksten) { const a = (tm - e.s) / 1300; q.globalAlpha = 1 - a * a; q.font = '16px "Lilita One",sans-serif'; q.textAlign = 'center'; q.lineWidth = 4; q.strokeStyle = '#17352b'; q.strokeText(e.t, e.x, e.y - a * 30); q.fillStyle = '#ffe08a'; q.fillText(e.t, e.x, e.y - a * 30); } q.globalAlpha = 1;
  q.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (scene === 'buiten' && !rust.matches) { if (!jet && nu() > jetT) jet = { x: -120, y: H * .42 }; if (jet) { jet.x += dt * W * .28 + dt * 90; jet.y -= dt * 26; straaljager(jet.x, jet.y); if (jet.x > W + 160) { jet = null; jetT = nu() + 9e4 + Math.random() * 9e4; } } }
  vonken = vonken.filter((v) => v.y < H + 20); for (const v of vonken) { v.b += dt * 16; v.x += v.a * dt * 45; v.y += v.b * dt * 45; q.fillStyle = v.c; q.fillRect(v.x, v.y, v.s, v.s * .6); }
  if (speelt && !bezoek && tm - tik > 1000) { tik = tm; knoppen(); werkAf(); nieuweOrder(); nieuwEvent(); nieuweDag(); if (blad) { let af = false; for (const e of $('inhoud').querySelectorAll('[data-t]')) { const r = +e.dataset.t - nu(); if (r <= 0) af = true; else e.textContent = duur(r); } if (af) toon(blad, true); } }
}
function straaljager(x, y) { q.save(); q.translate(x, y + 150); q.scale(1, .45); q.fillStyle = 'rgba(20,45,20,.2)'; jetvorm(); q.restore(); q.save(); q.translate(x, y); q.rotate(-.12); q.fillStyle = '#ffffff70'; q.fillRect(-150, -7, 105, 3); q.fillRect(-150, 4, 105, 3); q.fillStyle = '#6d7983'; jetvorm(); q.fillStyle = '#8e9aa4'; q.beginPath(); q.ellipse(6, 0, 34, 5, 0, 0, 7); q.fill(); q.fillStyle = '#2c3f4c'; q.beginPath(); q.ellipse(24, 0, 9, 3, 0, 0, 7); q.fill(); ['#d63a2f', '#ffffff', '#2f6fae'].forEach((c, i) => { q.fillStyle = c; q.beginPath(); q.moveTo(-12, 18); q.arc(-12, 18, 5, i * 2.094 - 1.57, i * 2.094 + .53); q.fill(); }); q.fillStyle = '#f28c28'; q.beginPath(); q.arc(-12, 18, 1.8, 0, 7); q.fill(); q.restore(); }
function jetvorm() { q.beginPath(); [[52, 0], [30, -6], [12, -9], [-16, -32], [-24, -32], [-18, -9], [-34, -20], [-42, -20], [-38, 0], [-42, 20], [-34, 20], [-18, 9], [-24, 32], [-16, 32], [12, 9], [30, 6]].forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); q.fill(); }

/* ---------- Camera en aanraken ---------- */
const naarWereld = (x, y) => [(x - W / 2) / cam.z + cam.x, (y - H / 2) / cam.z + cam.y];
const naarTegel = (x, y) => { const [a, b] = naarWereld(x, y); return [Math.floor((a / TW + b / TH) / 2), Math.floor((b / TH - a / TW) / 2)]; };
function klemCam() { const n = veld(); cam.z = Math.max(.3, Math.min(3, cam.z)); cam.x = Math.max(-n * 32, Math.min(n * 32, cam.x)); cam.y = Math.max(-40, Math.min(n * 32 + 40, cam.y)); }
function naarMidden() { const n = veld(); cam.x = scene === 'binnen' ? 0 : -16; cam.y = n * 16 + (scene === 'binnen' ? -30 : -10); cam.z = Math.max(.62, Math.min(1.9, (W + 30) / (n * 64))); if (scene === 'binnen') cam.z = Math.min(2.4, (W - 20) / (n * 64)); klemCam(); }
function formaat() { DPR = Math.min(2, devicePixelRatio || 1); const a = !W; W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; if (a) naarMidden(); if (!speelt) startCam(); }
function startCam() { cam.x = W > 800 ? 210 : 0; cam.y = W > 800 ? 200 : 255; cam.z = W > 800 ? 1.45 : .95; }
function wissel(s) { scene = s; teksten = []; sluit(); modus = null; document.body.classList.remove('bouwt'); document.body.classList.toggle('binnen', s === 'binnen'); poppen = []; herbereken(); const [x, y] = vrijePlek(); ik = maakPop({ kijk: (bezoek || S).kijk }); ik.x = ik.nx = x; ik.y = ik.ny = y; vulPoppen(); naarMidden(); klaar(); }
const vingers = new Map(); let sleep = null, knijp = 0, muisOp = false;
cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); vingers.set(e.pointerId, [e.clientX, e.clientY]); if (vingers.size === 1) sleep = { x: e.clientX, y: e.clientY, ver: 0 }; else { if (sleep) sleep.ver = 99; knijp = afstand(); } });
const afstand = () => { const [a, b] = [...vingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
cv.addEventListener('pointermove', (e) => {
  if (!speelt) return; const v = vingers.get(e.pointerId); if (!v) { if (modus && e.pointerType === 'mouse' && DING[modus.k].reeks) { muisOp = true;[modus.x, modus.y] = naarTegel(e.clientX, e.clientY); } return; }
  if (vingers.size === 1) { const dx = e.clientX - v[0], dy = e.clientY - v[1]; sleep.ver += Math.hypot(dx, dy); if (sleep.ver > 8) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; klemCam(); } vingers.set(e.pointerId, [e.clientX, e.clientY]); }
  else { vingers.set(e.pointerId, [e.clientX, e.clientY]); const d = afstand(); if (knijp) cam.z *= d / knijp; knijp = d; klemCam(); }
});
function los(e) { const had = vingers.delete(e.pointerId); if (had && !vingers.size) { if (e.type === 'pointerup' && sleep && sleep.ver <= 8 && speelt) tikOp(e.clientX, e.clientY, e.pointerType); sleep = null; } knijp = 0; }
cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
cv.addEventListener('wheel', (e) => { e.preventDefault(); if (!speelt) return; const a = naarWereld(e.clientX, e.clientY); cam.z *= Math.exp(-e.deltaY * .0015); klemCam(); const b = naarWereld(e.clientX, e.clientY); cam.x += a[0] - b[0]; cam.y += a[1] - b[1]; klemCam(); }, { passive: false });
function raakt(o, wx, wy) { const D = DING[o.k], [w, d] = maat(o), h = hoog(o) * .85, P = [[0, 0, h], [w, 0, h], [w, 0, 0], [w, d, 0], [0, d, 0], [0, d, h]].map(([a, b, c]) => iso(o.x + a, o.y + b, c)); let r = false; for (let i = 0, j = 5; i < 6; j = i++) if ((P[i][1] > wy) !== (P[j][1] > wy) && wx < (P[j][0] - P[i][0]) * (wy - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; }
function tikOp(sx, sy, soort) {
  const [tx, ty] = naarTegel(sx, sy), n = veld();
  if (modus) { const D = DING[modus.k], [w, d] = modus.r % 2 ? [D.d, D.w] : [D.w, D.d]; modus.x = tx - Math.floor((w - 1) / 2); modus.y = ty - Math.floor((d - 1) / 2); muisOp = soort === 'mouse'; if (modus.weg) return haalBestrating(tx, ty); if (D.reeks && !modus.o) zet(); return; }
  if (jet && !bezoek && Math.hypot(sx - jet.x, sy - jet.y) < 60) { jet.x += W; S.eur += 25; tel('jet'); meld('Vliegbasis Volkel groet je: € 25'); klaar(); return; }
  const [wx, wy] = naarWereld(sx, sy);
  const p = poppen.filter((e) => { const [x, y] = iso(e.x + .5, e.y + .5); return Math.abs(wx - x) < 12 && wy < y + 4 && wy > y - 36; }).sort((a, b) => b.x + b.y - a.x - a.y)[0];
  const o = lijst().filter((e) => !DING[e.k].grond && !DING[e.k].plat && raakt(e, wx, wy)).sort((a, b) => { const m = (e) => { const [w, d] = maat(e); return e.x + e.y + (w + d) / 2; }; return m(b) - m(a); })[0];
  if (bezoek) { if (p) zeg(p, p.naam ? kiesUit(['Welkom! Schoenen uit.', 'Ge komt toch niks lenen?', 'Niet aankomen, hè!', 'Mooier dan bij jou, hè?']) : p.varken ? 'Knor!' : roep(p)); else if (tx >= 0 && ty >= 0 && tx < n && ty < n) route(ik, tx, ty); return; }
  if (p && !(o && rijp(o))) { if (p.w) toon(['mens', p.w, Math.floor(Math.random() * 5)]); else if (p.varken) vangVarken(p); else zeg(p, roep(p)); return; }
  if (o) { if (o.k === 'akker') { if (rijp(o)) DOE.oogst(o.id); else toon(['akker', o.id]); return; } if (!o.bouw && huur(o) >= 5) { const h = Math.floor(huur(o)); S.eur += h; o.t = nu(); zweef(o, '+ € ' + h); klaar(); return; } return toon(o.eigen ? ['eigen'] : o.k === 'stal' ? ['stal', o.id] : o.k === 'tent' ? ['tent', o.id] : ['ding', o.id]); }
  if (tx < 0 || ty < 0 || tx >= n || ty >= n) return sluit(); if (blad) return sluit();
  const pv = pave[ty * n + tx], al = Math.round(ik.x) === tx && Math.round(ik.y) === ty; if (pv && al) return toon(['ding', pv.id]); route(ik, tx, ty);
}

/* ---------- Starten ---------- */
let zeker = false; const keuze = { haar: 1, stijl: 2, shirt: 0 };
function kiezer() { const k = { h: '#f0c29b', k: HAAR[keuze.haar], s: keuze.stijl, shirt: SHIRT[keuze.shirt] }; $('ikkop').innerHTML = portret(k, '#cfe8f2'); const r = (w, l, f, naam) => l.map((c, i) => `<button type="button" data-a="kies:${w},${i}" class="kleur ${keuze[w] === i ? 'aan' : ''}" ${f(c)} aria-label="${naam} ${i + 1}" aria-pressed="${keuze[w] === i}"></button>`).join(''); $('k-haar').innerHTML = r('haar', HAAR, (c) => `style="background:${c}"`, 'Haarkleur'); $('k-shirt').innerHTML = r('shirt', SHIRT, (c) => `style="background:${c}"`, 'Shirt'); $('k-stijl').innerHTML = ['Kaal', 'Kort', 'Vol', 'Lang'].map((c, i) => `<button type="button" data-a="kies:stijl,${i}" class="stijl ${keuze.stijl === i ? 'aan' : ''}" aria-pressed="${keuze.stijl === i}">${c}</button>`).join(''); }
function begin() { scene = 'buiten'; document.body.classList.remove('binnen', 'bouwt'); document.body.classList.add('intro'); sluit(); poppen = []; S = voorbeeld(); herbereken(); vulPoppen(); const o = laad(), kp = o ? null : kopieen()[0], oud = kp && kopieInfo(kp); $('verder').hidden = !(o || oud); if (o || oud) $('verder').textContent = o ? `Verder met het dorp van ${o.naam}` : `Zet het dorp van ${oud.naam} terug`; $('begin').className = o ? 'licht' : ''; $('begin').textContent = o ? 'Nieuw dorp beginnen' : 'Begin met bouwen'; zeker = false; kiezer(); startCam(); }
function start() { tijdHerstel(S); speelt = true; verouderd = false; if (bezoek) { bezoek = null; document.body.classList.remove('bezoek'); } document.body.classList.remove('intro'); poppen = []; jetT = nu() + 6e4; wissel('buiten'); bewaar(); }
document.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (t) { bouwTab = t.dataset.tab; return toon(blad, true); } const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, r] = b.dataset.a.split(':'), p = r ? r.split(',') : []; if (bezoek && !['gluur', 'naarhuis', 'sluit'].includes(a)) return; if (a === 'blad') toon(p); else DOE[a](...p); });
$('start').addEventListener('submit', (e) => { e.preventDefault(); DOE.begin(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modus ? stopBouw() : sluit(); });
addEventListener('resize', formaat); addEventListener('pagehide', bewaar); document.addEventListener('visibilitychange', () => { if (document.hidden) bewaar(); else bijwerken(); }); addEventListener('focus', bijwerken); addEventListener('pointerdown', bijwerken, true); setInterval(() => { if (!document.hidden) { bewaar(); if (speelt) dagKopie(); } }, 15000);
for (const e of document.querySelectorAll('[data-ic]')) e.innerHTML = ic(e.dataset.ic);
kopieBijStart(); begin(); formaat(); requestAnimationFrame(frame);
document.fonts?.load('10px "Lilita One"').then(() => { for (const k in spriteBuf) delete spriteBuf[k]; }).catch(() => { });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ s: speelt ? bezoek || S : null, naam: $('naam').value })); const terugzet = (d) => { if (d?.naam) $('naam').value = d.naam; const h = herstel(d?.s); if (h) { S = h; start(); } }; hot?.ready ? hot.ready(terugzet) : terugzet(hot?.data);
