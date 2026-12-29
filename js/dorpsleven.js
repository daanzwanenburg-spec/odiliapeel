// RKSV en kantine, het atelier, schapendag en grond bijkopen. Wordt vóór game.js geladen; alles hier draait pas tijdens het spel.
const heeft = (k) => S.dingen.some((o) => o.k === k), rijk = () => S.taak >= 29 ? 5 : 1, rust2 = (k, ms) => ms - (nu() - (S.klets[k] || 0));

/* ---------- Grond ---------- */
function grondKaart() { const g = S.grond, n = FASE[fase()][2] + g * 2; return g >= GROND.length ? '' : `<button class="ding veeg" data-a="grond">${ic('ster')}<span><strong>Grond bijkopen</strong><small>William verkoopt een strook. Van ${n} bij ${n} naar ${n + 2} bij ${n + 2} tegels.</small><b class="kost ${S.eur < GROND[g] ? 'mis' : ''}">${ic('eur')}${geld(GROND[g])}</b></span></button>`; }

/* ---------- RKSV ---------- */
let wed = null;
const TACTIEK = { aanval: ['Alles naar voren', 'Ook de keeper'], bus: ['Bus parkeren', 'William leent een trekker'], bier: ['Rondje beloven', 'Joost regelt de motivatie'] };
function joostBlok(extra) {
  if (!heeft('voetbal')) return extra('ster', 'Nog geen veld?', 'Herman legt het veld van RKSV Odiliapeel aan', 'blad:mens,herman', 'Naar Herman'); if (!heeft('kantine')) return '<p>Zet eerst de kantine neer. Zonder kantine komt er niemand.</p>';
  return extra('ster', 'Thuiswedstrijd', rust2('wedstrijd', 6e5) > 0 ? `De benen zijn nog zwaar, over ${teller(S.klets.wedstrijd + 6e5, duur(rust2('wedstrijd', 6e5)))}` : 'RKSV Odiliapeel in het groen en wit', 'blad:wedstrijd', 'Spelen', rust2('wedstrijd', 6e5) > 0 ? 'disabled' : '') + extra('eur', 'Rondje van de zaak', `Joost drinkt de helft zelf op. ${S.moed ? 'Het team is er klaar voor!' : 'Geeft de RKSV moed voor de volgende wedstrijd'}`, 'joostrondje', `€ ${geld(20 * rijk())}`, S.moed ? 'disabled' : '');
}

/* ---------- De Kroef ---------- */
const fabriek = () => S.dingen.find((o) => o.k === 'kroef'), werkers = (o) => o === fabriek() ? Math.min(I.bewoners - 1, KROEF.banen * niv(o)) : 0; // alleen de eerste fabriek heeft personeel
const kroefPrijs = (o) => KROEF.prijs + niv(o) - 1, kroefKlaar = () => S.kroef && nu() >= S.kroef.klaar ? S.kroef.geld : 0;
function kroefInnen() { const e = kroefKlaar(); if (e) S.kroef = null; return e; }
function kroefBlok(o = fabriek()) {
  if (!o) return `<p>De fabriek staat er nog niet. Herman bouwt hem voor je.</p><div class="rij">${knop('blad:mens,herman', 'Naar Herman')}</div>`; const a = S.mat.aard || 0, max = KROEF.lading * niv(o), n = Math.min(a, max), K = S.kroef;
  let h = `<h3>Aan het werk</h3><p><strong>${werkers(o)} inwoners</strong> werken bij De Kroef. Er zijn ${KROEF.banen * niv(o)} banen. Elke werknemer levert je € ${KROEF.loon} per minuut op.</p><h3>Aan de band</h3>`;
  if (K && !kroefKlaar()) return h + `<p>${geld(K.n)} aardappelen worden gewassen, geschild en toegesproken. Klaar over ${teller(K.klaar, duur(K.klaar - nu()))}, voor € ${geld(K.geld)}.</p>`;
  if (K) return h + `<p class="uitslag">De lading is klaar!</p><div class="rij">${knop('kroefhaal', `Haal € ${geld(K.geld)} op`)}</div>`;
  return h + `<div class="regel">${ic('aard')}<span><strong>Aardappelen leveren</strong><small>€ ${kroefPrijs(o)} per stuk, hooguit ${max} per keer. Je hebt er ${geld(a)}</small></span>${knop('kroef', n ? `Lever ${n}` : 'Geen piepers', '', n ? '' : 'disabled')}</div>`;
}

/* ---------- Snacks van Hennie ---------- */
const porties = () => Math.max(0, ...S.dingen.filter((o) => o.k === 'friettent').map(niv)), snackOpen = () => Object.keys(SNACK).filter((k) => S.taak >= (SNACK[k].t || 0));
const snackVanDag = () => { const l = snackOpen(); return l[Math.floor(dagNr(dagNaam(0)) / 864e5) % l.length]; }, snackGeld = (k) => SNACK[k].geld * porties() * (k === snackVanDag() ? 2 : 1);
const panKlaar = () => S.pan && nu() >= S.pan.klaar ? S.pan.geld : 0; function panInnen() { const e = panKlaar(); if (e) S.pan = null; return e; }
function snackBlok() {
  const n = porties(); if (!n) return '<p>Zet eerst de friettent neer, dan gooit Hennie ook snacks in het vet.</p>'; const P = S.pan;
  if (P && !panKlaar()) return `<h3>Snacks</h3><p>${SNACK[P.k].naam} in het vet! Klaar over ${teller(P.klaar, duur(P.klaar - nu()))}, voor € ${geld(P.geld)}.</p>`;
  if (P) return `<h3>Snacks</h3><p class="uitslag">${SNACK[P.k].naam} zijn klaar!</p><div class="rij">${knop('panhaal', `Verkoop voor € ${geld(P.geld)}`)}</div>`.replace('Kapsalon zijn', 'De kapsalon is');
  return `<h3>Snacks <small>${n} ${n === 1 ? 'portie' : 'porties'} tegelijk</small></h3>` + snackOpen().map((k) => { const D = SNACK[k], kan = Object.entries(D.nodig).every(([m, v]) => (S.mat[m] || 0) >= v * n); return `<div class="regel">${ic(D.nodig.boods && !D.nodig.vlees ? 'boods' : 'vlees')}<span><strong>${D.naam}${k === snackVanDag() ? ', snack van de dag!' : ''}</strong><small>${D.z}</small>${kostRij(Object.fromEntries(Object.entries(D.nodig).map(([m, v]) => [m, v * n])))}</span>${knop('bak:' + k, `€ ${geld(snackGeld(k))}`, '', kan ? '' : 'disabled')}</div>`; }).join('');
}

/* ---------- Atelier ---------- */
const kunstBuf = {}, kunstPlaat = (a) => kunstBuf[a.v] ||= (() => { // het schilderij zelf, zonder lege rand
  const c = sprite('kunst', String(a.v)).c, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, u = document.createElement('canvas'); u.width = w * 2; u.height = h * 2; u.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w * 2, h * 2); return u.toDataURL();
})();
function fransBlok(extra) {
  if (!heeft('atelier')) return '<p>Zet eerst het atelier neer. Frans schildert nu op de achterkant van bonnetjes.</p>'; const t = rust2('kunst', 48e4), l = MATS.filter((k) => (S.mat[k] || 0) >= 10);
  let h = `<h3>Laat iets maken <small>kost 10 stuks</small></h3>`; h += t > 0 ? `<p>Frans zoekt zijn kwast. Over ${teller(S.klets.kunst + 48e4, duur(t))} weer.</p>` : S.kunst.length > 7 ? '<p>Het atelier staat vol. Verkoop eerst iets, of hang het op.</p>' : l.length ? `<p>Waarvan? Frans luistert toch niet.</p><div class="rij">${l.map((k) => knop('maakkunst:' + k, MAT[k].naam, 'licht')).join('')}</div>` : '<p>Je hebt van iets 10 stuks nodig. Frans maakt overal kunst van.</p>';
  if (S.kunst.length) h += '<h3>In het atelier</h3>' + S.kunst.map((a) => `<div class="regel"><img src="${kunstPlaat(a)}" alt="" width="56" height="64" style="object-fit:contain"><span><strong>“${a.titel}”</strong><small>Van ${MAT[a.m]?.naam.toLowerCase() || 'iets'}</small></span>${knop('blad:kunstwerk,' + a.id, 'Bekijk')}</div>`).join(''); return h;
}

/* ---------- Schapen ---------- */
const WOLTIJD = 24e4, wolKlaar = (e) => nu() - e.s >= WOLTIJD, dagVan = (d) => new Date(dagNr(d)).getUTCDay(), schapendag = () => klok.echt && dagVan(dagNaam(0)) === 6;
const lot = (a, b) => { const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return h - Math.floor(h); };
const slot = () => Math.floor(nu() / 6e5), schaapKoop = () => Math.round((60 + lot(slot(), 1) * 100) * rijk()), schaapGeld = () => Math.round(schaapKoop() * (.6 + lot(slot(), 2) * .32)), wolGeld = () => Math.round((8 + lot(slot(), 3) * 16) * rijk());
const uur = () => Math.floor(nu() / 36e5), aanbiedingen = () => AANBOD.map((a, i) => [lot(uur(), i + 9), i]).filter(([, i]) => S.taak >= MENSEN[AANBOD[i].w].vanaf).sort((a, b) => a[0] - b[0]).slice(0, 3).map((e) => e[1]);
const waarNaam = { eur: 'euro', schaap: 'schaap', wol: 'wol' }, hoeveel = (k, v) => k === 'eur' ? v * rijk() : v, heb = (k) => k === 'eur' ? S.eur : k === 'schaap' ? S.schapen.length : k === 'wol' ? S.wol : S.mat[k] || 0;
const lijstje = (o) => Object.entries(o).map(([k, v]) => k === 'eur' ? `€ ${geld(hoeveel(k, v))}` : `${v} ${waarNaam[k] || MAT[k].naam.toLowerCase()}`).join(' en ');
function schaapPoppen(oud) {
  const zet = (e, x) => poppen.push(oud.find((p) => p.schaap === e) || maakPop({ schaap: e, kijk: varkenKijk, ...x })); for (const e of S.schapen.slice(0, 12)) zet(e); if (schapendag() && S.taak >= 6) for (const e of GASTSCHAAP) zet(e);
}
const GASTSCHAAP = Array.from({ length: 14 }, () => ({ gast: 1, s: 0 })); let laatsteDag = null;
function schapenTik() {
  const d = schapendag(); if (d !== laatsteDag) { laatsteDag = d; vulPoppen(); } if (!d || S.taak < 6 || S.schaapdag === dagNaam(0) || blad || modus) return;
  S.schaapdag = dagNaam(0); let extra = ''; if (!S.schapen.length) { S.schapen.push({ s: nu() - WOLTIJD }); extra = ' Eentje loopt al de hele ochtend achter je aan. Die is nu van jou.'; } vulPoppen(); feestje(120); klaar(); toon(['schapendag', extra]);
}
function tikSchaap(p) {
  if (p.schaap.gast) { zeg(p); return meld(kiesUit(['Dit schaap is van iemand anders. Het kijkt wel verliefd.', 'Tieneke telt mee: ze is al drie keer in slaap gevallen.', 'Dit schaap wil alleen praten met je manager.'])); }
  if (!wolKlaar(p.schaap)) { zeg(p); return toon(['markt']); } p.schaap.s = nu(); S.wol += 2; tel('scheer', 2); meld(`${SCHAAPNAAM[S.schapen.indexOf(p.schaap) % 12]} is geschoren: 2 wol. ${kiesUit(['Het staat goed.', 'Nu heeft het schaap het koud.', 'Frans noemt het kunst.'])}`); klaar();
}

const LEVEN_DOE = {
  bak(k) { const n = porties(); if (!n || S.pan || !snackOpen().includes(k)) return; const l = Object.entries(SNACK[k].nodig); if (l.some(([m, v]) => (S.mat[m] || 0) < v * n)) return; for (const [m, v] of l) S.mat[m] -= v * n; S.pan = { k, klaar: nu() + BAKTIJD * 1000, geld: snackGeld(k) }; tel('snack'); vriend('hennie', 2); meld(kiesUit(['Hennie: “In het vet!” De rij juicht.', 'Hennie heeft er stiekem al eentje op.', 'De hele straat ruikt nu naar vrijdag.'])); klaar(); },
  panhaal() { const e = panInnen(); if (!e) return; S.eur += e; feestje(40); meld(`Uitverkocht! Hennie geeft je € ${geld(e)}. En een servetje.`); klaar(); },
  kroef() { const o = fabriek(), n = o ? Math.min(S.mat.aard || 0, KROEF.lading * niv(o)) : 0; if (!n || S.kroef) return; S.mat.aard -= n; S.kroef = { n, klaar: nu() + KROEF.tijd * 1000, geld: n * kroefPrijs(o) }; tel('kroef', n); tel('verkoop:aard', n); vriend('kroef', 2); meld(`${n} piepers op de band. ${kiesUit(['Eentje rolde weg. Die is nu van Joep.', 'De sirene gaat. Pauze!', 'William zwaait ze uit.'])}`); klaar(); },
  kroefhaal() { const e = kroefInnen(); if (!e) return; S.eur += e; feestje(40); meld(`De Kroef betaalt € ${geld(e)}. En je krijgt een haarnetje.`); klaar(); },
  grond() { const p = GROND[S.grond]; if (!p) return; if (S.eur < p) return meld(`William wil € ${geld(p)} zien. In het echt.`); S.eur -= p; S.grond++; tel('grond'); vriend('william', 3); sluit(); maakVrij(); naarMidden(); feestje(90); klaar(); meld(`William verzet de paaltjes. Je grond is nu ${veld()} bij ${veld()}.`); },
  joostrondje() { const p = 20 * rijk(); if (S.moed) return; if (S.eur < p) return meld('Joost: “Zonder centen schenk ik alleen kraanwater.”'); S.eur -= p; S.moed = true; tel('joostrondje'); vriend('joost', 2); for (const e of poppen) if (!e.varken && !e.kab && !e.schaap && Math.random() < .5) zeg(e, kiesUit(['Proost!', 'Eentje kan nog wel!', 'Hup RKSV!', 'Groen en wit!'])); meld(kiesUit(['Tien bestelde biertjes, vijf aangekomen. Joost weet van niks.', 'Joost heeft voorgeproefd. Grondig.', 'Proost! Joost had er toevallig al vijf op.'])); klaar(); },
  wedstrijd(t) {
    if (!Object.hasOwn(TACTIEK, t) || !heeft('voetbal') || !heeft('kantine') || rust2('wedstrijd', 6e5) > 0) return; const w = (n) => Math.floor(Math.random() * (n + 1)); let a = w(3), b = w(3); if (t === 'aanval') { a += w(3); b += w(2); } if (t === 'bus') { a = w(2); b = w(1); } if (t === 'bier') { a = w(7); b = w(6); } if (S.moed) a += 1;
    const e = Math.max(150, Math.round(I.min * (a > b ? 6 : a === b ? 4 : 2))), tegen = kiesUit(TEGEN); S.moed = false; S.klets.wedstrijd = nu(); S.eur += e; tel('wedstrijd'); if (a > b) { tel('wedstrijdwin'); feestje(140); } vriend('joost', 2);
    wed = { a, b, tegen, e, r: [kiesUit(['3e minuut: de bal is lek. Roy lijmt hem.', '8e minuut: er staat een varken buitenspel.', '11e minuut: Tieneke roept zo hard dat iedereen stopt.', '15e minuut: de grensrechter blijkt een kabouter.']), kiesUit(['Rust: Joost heeft de thee vervangen.', 'Rust: Hennie is door de bitterballen heen. Paniek!', 'Rust: de peptalk duurde langer dan de eerste helft.']), kiesUit(['67e minuut: William moet weg. De bieten.', '72e minuut: Poetje heeft iets te warm gelopen.', '80e minuut: Bart Jans verkoopt de cornervlag.', '88e minuut: de keeper staat nog in de kantine.'])], slot: a > b ? kiesUit(['Gewonnen! Joost geeft een rondje. Op jouw rekening.', 'Winst! Het hele dorp is schor.']) : a === b ? 'Gelijkspel. In de kantine wordt het alsnog gewonnen.' : kiesUit(['Verloren. Maar de derde helft was voor ons!', 'Verloren. De omzet van de kantine was nog nooit zo hoog.']) }; klaar(); toon(['wedstrijd']);
  },
  maakkunst(m) { if (!heeft('atelier') || S.kunst.length > 7 || rust2('kunst', 48e4) > 0 || (S.mat[m] || 0) < 10) return; S.mat[m] -= 10; S.klets.kunst = nu(); const g = Math.random(), a = { id: nu(), m, v: Math.floor(Math.random() * 8), titel: TITEL.map(kiesUit).join(' '), g: g < .35 ? 0 : g < .75 ? 1 : g < .95 ? 2 : 3 }; S.kunst.push(a); tel('kunst'); vriend('frans', 2); klaar(); toon(['kunstwerk', a.id]); },
  verkoopkunst(id) {
    const a = S.kunst.find((e) => e.id === +id); if (!a) return; const e = a.g === 0 ? 3 : Math.round(a.g === 1 ? Math.max(80, I.min * 2) : a.g === 2 ? Math.max(400, I.min * 6) : Math.max(4000, I.min * 40)); S.kunst = S.kunst.filter((q) => q !== a); S.eur += e; tel('kunstweg'); klaar(); if (a.g > 1) feestje(a.g * 70);
    toon(['afloop', 'frans', [kiesUit(['Hennie heeft het gekocht. Als dienblad.', 'Verkocht aan iemand die dacht dat het een raam was.', 'Het ligt nu onder een wiebelende tafel in de kantine.']), kiesUit(['Tieneke heeft het gekocht. “Dan kan ik erover praten.”', 'Een toerist uit Uden vond het “heel eh, groot”.']), kiesUit(['Een echte verzamelaar! Die moest er zelfs een beetje van huilen.', 'Twee kopers begonnen te bieden. Een van de twee was Frans zelf.']), 'Een museum uit Amsterdam betaalt een fortuin! Frans denkt nog steeds dat het ondersteboven hangt.'][a.g], `+ € ${geld(e)}`]);
  },
  hang(id) { const a = S.kunst.find((e) => e.id === +id); if (a) startBouw('kunst', null, a); },
  schaapkoop() { const p = schaapKoop(); if (!schapendag()) return meld('Dat kan alleen op schapendag'); if (S.schapen.length >= 12) return meld('Twaalf schapen is genoeg. Tieneke raakt de tel kwijt.'); if (S.eur < p) return meld(`Geert wil € ${geld(p)}`); S.eur -= p; S.schapen.push({ s: nu() }); tel('schaap'); vulPoppen(); meld(`${SCHAAPNAAM[(S.schapen.length - 1) % 12]} loopt nu door je dorp`); klaar(); },
  schaapweg() { if (!schapendag() || !S.schapen.length) return; const p = schaapGeld(); S.schapen.pop(); S.eur += p; vulPoppen(); meld(`Bart betaalt € ${geld(p)}. Het schaap zwaait nog even.`); klaar(); },
  wolweg() { if (!schapendag() || !S.wol) return; const p = wolGeld() * S.wol; meld(`Frenk koopt ${S.wol} wol voor € ${geld(p)}. Dat wordt een bank.`); S.eur += p; S.wol = 0; klaar(); },
  scheer() { const l = S.schapen.filter(wolKlaar); if (!l.length) return; for (const e of l) e.s = nu(); S.wol += l.length * 2; tel('scheer', l.length * 2); meld(`${l.length * 2} wol erbij. ${kiesUit(['Het tocht nu in de wei.', 'Ze herkennen elkaar niet meer.'])}`); klaar(); },
  ruil(i) {
    i = +i; if (!schapendag() || !aanbiedingen().includes(i)) return toon(['markt'], true); const u = uur(); if (S.markt?.u !== u) S.markt = { u, af: [] }; if (S.markt.af.includes(i)) return; const A = AANBOD[i];
    for (const [k, v] of Object.entries(A.geef)) if (heb(k) < hoeveel(k, v)) return meld(`Je mist nog ${k === 'eur' ? '€ ' : ''}${geld(hoeveel(k, v) - heb(k))}${k === 'eur' ? '' : ' ' + (waarNaam[k] || MAT[k].naam.toLowerCase())}`); if (A.krijg.schaap && S.schapen.length >= 12) return meld('Je hebt al twaalf schapen. Meer kun je er niet tellen.'); const vrijK = Object.entries(A.geef).reduce((s, [k, v]) => s + (MAT[k] ? v : 0), 0), er = Object.entries(A.krijg).reduce((s, [k, v]) => s + (MAT[k] ? v : 0), 0); if (er && plek() + vrijK < er) return meld('Je opslag is te vol voor deze ruil');
    const doe = (k, v) => { if (k === 'eur') S.eur += v; else if (k === 'wol') S.wol += v; else if (k === 'schaap') S.schapen.push({ s: nu() }); else S.mat[k] = (S.mat[k] || 0) + v; }; for (const [k, v] of Object.entries(A.geef)) doe(k, -hoeveel(k, v)); for (const [k, v] of Object.entries(A.krijg)) doe(k, hoeveel(k, v)); S.markt.af.push(i); tel('ruil'); vriend(A.w, 2); vulPoppen(); meld(`Geruild! Je krijgt ${lijstje(A.krijg)}.`); klaar();
  },
  wolwin(k) { const p = k === 'grootschaap' ? 40 : k === 'schapenkleed' ? 12 : 0; if (!p || !schapendag() || (k === 'grootschaap' && S.win[k])) return; if (S.wol < p) return meld(`Je hebt ${p} wol nodig en je hebt er ${S.wol}`); S.wol -= p; S.win[k] = (S.win[k] || 0) + 1; feestje(80); klaar(); toon(['gewonnen', k, k === 'grootschaap' ? 'Tieneke heeft drie nachten doorgebreid. Het Grote Schaap is af!' : 'Een echt schapenkleed. Het schaap zelf loopt gewoon nog rond, in een trui.']); },
};
const LEVEN_BLAD = {
  wedstrijd() {
    if (wed && rust2('wedstrijd', 6e5) > 0) return ['Uitslag', `<p class="uitslag">RKSV Odiliapeel ${wed.a} - ${wed.b} ${wed.tegen}</p>${wed.r.map((t) => `<p>${t}</p>`).join('')}<p class="ballon">${wed.slot}</p><p class="uitslag">+ € ${geld(wed.e)}</p><div class="rij">${knop('sluit', 'Naar de kantine')}</div>`];
    return ['Thuiswedstrijd', `<p>Hoe gaan we het aanpakken? Winst levert het meeste op, maar de kantine verdient altijd.</p>${S.moed ? '<p class="uitslag">Het team heeft moed ingedronken: 1 doelpunt extra</p>' : ''}${Object.entries(TACTIEK).map(([k, [t, z]]) => `<div class="regel"><span><strong>${t}</strong><small>${z}</small></span>${knop('wedstrijd:' + k, 'Aftrap')}</div>`).join('')}`];
  },
  kunstwerk(id) { const a = S.kunst.find((e) => e.id === +id); if (!a) return null; return [`“${a.titel}”`, `<div class="groot"><img src="${kunstPlaat(a)}" alt=""></div><p class="ballon">${['Frans kijkt er lang naar. “Wie heeft dit gemaakt?”', '“Dit ben ik zelf. Van binnen. Op een maandag.”', '“Hij is af! Niet aankomen. Of juist wel.”', '“Je moet het voelen. Met je ellebogen.”'][a.v % 4]}</p><p>Wat het waard is, weet je pas als je het verkoopt.</p><div class="rij">${heeft('huisje') ? knop('hang:' + a.id, 'Zet in huis', 'licht') : ''}${knop('verkoopkunst:' + a.id, 'Verkopen')}</div>`]; },
  schapendag(extra) { return ['Het is schapendag!', `<p class="ballon">Overal schapen! Op straat, op het veld en eentje in de kantine. Vandaag is het markt, tot middernacht.${extra}</p><div class="rij">${knop('blad:markt', 'Naar de markt')}${knop('sluit', 'Schapen kijken', 'licht')}</div>`]; },
  markt() {
    const d = schapendag(), kl = S.schapen.filter(wolKlaar).length, eerst = S.schapen.filter((e) => !wolKlaar(e)).map((e) => e.s + WOLTIJD).sort((a, b) => a - b)[0], rg = (i, t, z, k) => `<div class="regel">${i}<span><strong>${t}</strong><small>${z}</small></span>${k}</div>`;
    let h = rg(ic('schaap'), `${S.schapen.length} van 12 schapen`, S.schapen.length ? kl ? `${kl} klaar om te scheren` : `Weer wol over ${teller(eerst, duur(eerst - nu()))}` : 'Je hebt nog geen schaap', knop('scheer', 'Scheer', '', kl ? '' : 'disabled')) + `<p>Je hebt <strong>${S.wol} wol</strong>. Scheren kan elke dag, handelen alleen op zaterdag.</p>`;
    if (!d) { const n = (6 - dagVan(dagNaam(0)) + 7) % 7; return ['Mijn schapen', h + `<p class="ballon">${n === 1 ? 'Morgen' : `Over ${n} dagen`} is het schapendag. Tieneke is de schapen al aan het kammen.</p>`]; }
    const t = (slot() + 1) * 6e5; h += `<h3>Kraampjes <small>nieuwe prijzen over ${teller(t, duur(t - nu()))}</small></h3>` + rg(kop('geert'), 'Schaap kopen', 'Met garantie tot de hoek', knop('schaapkoop', `€ ${geld(schaapKoop())}`)) + rg(kop('bart'), 'Schaap verkopen', 'Bart doet net of het weinig is', knop('schaapweg', `€ ${geld(schaapGeld())}`, 'licht', S.schapen.length ? '' : 'disabled')) + rg(kop('frenk'), 'Alle wol verkopen', `€ ${geld(wolGeld())} per stuk`, knop('wolweg', `€ ${geld(wolGeld() * S.wol)}`, 'licht', S.wol ? '' : 'disabled'));
    const e = (uur() + 1) * 36e5; h += `<h3>Gekke aanbiedingen <small>nieuwe over ${teller(e, duur(e - nu()))}</small></h3>` + aanbiedingen().map((i) => { const A = AANBOD[i], af = S.markt?.u === uur() && S.markt.af.includes(i); return rg(kop(A.w), A.t, `${A.z}<br><b>Jij geeft ${lijstje(A.geef)}, je krijgt ${lijstje(A.krijg)}</b>`, knop('ruil:' + i, af ? 'Geruild' : 'Ruil', '', af ? 'disabled' : '')); }).join('');
    return ['Schapendag', h + '<h3>Alleen op schapendag</h3>' + rg(`<img src="${plaatje('grootschaap')}" alt="" width="52" height="52" style="object-fit:contain">`, 'Het Grote Schaap', S.win.grootschaap ? 'Die heb je al' : 'Standbeeld voor in je dorp', knop('wolwin:grootschaap', '40 wol', '', S.win.grootschaap ? 'disabled' : '')) + rg(`<img src="${plaatje('schapenkleed')}" alt="" width="52" height="40" style="object-fit:contain">`, 'Schapenkleed', 'Voor in huis, met 9 gezelligheid', knop('wolwin:schapenkleed', '12 wol'))];
  },
};
