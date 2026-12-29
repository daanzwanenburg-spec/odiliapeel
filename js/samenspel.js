// Samen bouwen, de weekstrijd en streken. De regels in de database bewaken tempo en maximum; hier staat het spel.
let projecten = null, standen = null, spelFout = '', bezoekBij = null, bezigGeven = false; const postvak = [];
const SV = { '.sv': 'timestamp' }, keus = (w) => `<div class="keus" role="group" aria-label="Kies">${[['vrienden', 'Ranglijst'], ['samen', 'Samen bouwen'], ['week', 'Weekstrijd']].map(([k, t]) => `<button data-a="${k}" class="${k === w ? 'aan' : ''}" aria-pressed="${k === w}">${t}</button>`).join('')}</div>`;
const foutTekst = (e) => /401|403/.test(e.message) ? 'Dit gaat bijna open. Herman zoekt de sleutel nog.' : 'Er is geen verbinding. Probeer het zo nog eens.';
const naamVan = (id) => id === wie?.id ? 'Jij' : esc(vrienden?.find((v) => v.id === id)?.naam || 'Onbekende bouwvakker');
const getal = (v) => Math.max(0, Math.floor(+v) || 0), zet2 = (pad, d) => online(pad, { method: 'PUT', body: JSON.stringify(d) });
async function namen() { if (!vrienden) { const l = await leesLijst(); vrienden ||= l; } }

/* ---------- Samen bouwen ---------- */
const maxDeel = (P, m) => Math.ceil(P.nodig[m] * DEEL), inleg = (P, id, m) => Math.min(maxDeel(P, m), getal(projecten?.[P.id]?.[id]?.[m]));
const geleverd = (P, m) => Math.min(P.nodig[m], Object.keys(projecten?.[P.id] || {}).reduce((a, id) => a + inleg(P, id, m), 0));
const ver = (P) => { const m = Object.keys(P.nodig); return m.reduce((a, k) => a + geleverd(P, k) / P.nodig[k], 0) / m.length; }, isAf = (P) => Object.keys(P.nodig).every((m) => geleverd(P, m) >= P.nodig[m]);
const aandeel = (P, id) => { const m = Object.keys(P.nodig); return m.reduce((a, k) => a + inleg(P, id, k) / P.nodig[k], 0) / m.length; }, huidig = () => PROJECT.find((P) => !isAf(P));
async function haalProjecten() { projecten = await online('project') || {}; prijsProject(); }
function prijsProject() { // iedereen die heeft meegeholpen, krijgt het gebouw
  if (!speelt || bezoek || !wie) return; for (const P of PROJECT) if (isAf(P) && !S.prijs[P.id] && aandeel(P, wie.id) > 0) { const e = Math.max(500, Math.round(I.min * 15)); S.prijs[P.id] = 1; S.win[P.ding] = (S.win[P.ding] || 0) + 1; S.eur += e; tel('samen'); postvak.push(['gewonnen', P.ding, `${P.t} is af! Jij hebt meegeholpen, dus je krijgt er zelf een. Met € ${geld(e)} erbij voor de slijtage aan je rug.`]); klaar(); }
}
const kanGeven = (P, m) => Math.max(0, Math.min(S.mat[m] || 0, 50, P.nodig[m] - geleverd(P, m), maxDeel(P, m) - inleg(P, wie?.id, m)));
BLAD.samen = () => {
  let h = keus('samen'); if (spelFout) return ['Samen bouwen', h + `<p class="let">${spelFout}</p><div class="rij">${knop('samen', 'Opnieuw proberen')}</div>`]; if (!projecten) return ['Samen bouwen', h + '<p>Even kijken hoe ver de bouw is...</p>'];
  const P = huidig(), af = PROJECT.filter(isAf);
  if (P) {
    const v = ver(P), pl = plaatje(P.ding), l = Object.keys(projecten[P.id] || {}).map((id) => [id, aandeel(P, id)]).filter((e) => e[1] > 0).sort((a, b) => b[1] - a[1]);
    h += `<div class="regel">${kop(P.w)}<span><strong>${P.t}</strong><small>${P.z}</small></span></div><div class="werk" role="img" aria-label="${Math.floor(v * 100)} procent af"><img src="${pl}" alt=""><img src="${pl}" alt="" style="clip-path:inset(${100 - v * 100}% 0 0 0)"></div><p class="uitslag">${Math.floor(v * 100)}% af</p>`;
    for (const m of Object.keys(P.nodig)) { const g = geleverd(P, m), a = kanGeven(P, m), vol = g >= P.nodig[m], mijn = inleg(P, wie?.id, m) >= maxDeel(P, m); h += `<div class="lever"><div class="regel" style="border:0;padding:0">${ic(m)}<span><strong>${MAT[m].naam}</strong><small>${geld(g)} van ${geld(P.nodig[m])}, jij hebt er ${geld(S.mat[m] || 0)}</small></span>${vol ? '<strong>Klaar</strong>' : mijn ? '<small>Jouw deel is vol</small>' : knop('geef:' + m, a ? `Geef ${a}` : 'Geef', '', a && !bezigGeven ? '' : 'disabled')}</div><div class="meter"><i style="width:${g / P.nodig[m] * 100}%"></i></div></div>`; }
    h += `<small>Je geeft hooguit 50 per keer en een derde van het totaal. Je hebt elkaar dus nodig. Als het af is, krijgt iedereen die heeft geholpen er zelf een.</small>${l.length ? `<h3>De bouwploeg</h3>${l.map(([id, a], i) => `<div class="stand ${id === wie?.id ? 'ik' : ''}"><b>${i + 1}</b><strong>${naamVan(id)}</strong><span>${a < .01 ? 'minder dan 1' : Math.round(a * 100)}%</span></div>`).join('')}` : '<p>Er heeft nog niemand iets gebracht. Wees de eerste, dan kun je daar jaren over opscheppen.</p>'}`;
  } else h += '<p class="uitslag">Alles is af!</p><p>Jullie hebben alles gebouwd wat we konden verzinnen. Het volgende plan ligt nog op de tekentafel. Onder de koffie.</p>';
  if (af.length) h += `<h3>Al gebouwd</h3>${af.map((Q) => `<div class="regel"><img src="${plaatje(Q.ding)}" alt="" width="64" height="56" style="object-fit:contain"><span><strong>${Q.t}</strong><small>${aandeel(Q, wie?.id) > 0 ? 'Jij hebt meegeholpen' : 'Gebouwd zonder jou'}</small></span></div>`).join('')}`;
  return ['Samen bouwen', h];
};

/* ---------- Weekstrijd ---------- */
const strijd = (nr) => WEEK[(((nr - WEEK1) % WEEK.length) + WEEK.length) % WEEK.length], weekEinde = () => (weekNr() + 1) * 6048e5 - 262800000;
// Vanaf week 2975 telt een oogst mee tot 50 akkers per 45 seconden, anders wint wie de meeste akkers heeft
const telStrijd = (nr) => nr > WEEK1 ? strijd(nr).tel.replace('oogst:', 'strijd:') : strijd(nr).tel;
function mijnWeek() { const nr = weekNr(), k = telStrijd(nr); if (S.week?.nr !== nr) S.week = { nr, s: S.tel[k] || 0 }; return Math.max(0, (S.tel[k] || 0) - S.week.s); }
const rang = (d) => Object.entries(d || {}).map(([id, v]) => ({ id, n: getal(v?.n), t: +v?.t || 0 })).filter((v) => v.n > 0).sort((a, b) => b.n - a.n || a.t - b.t);
let weekUit = null, weekT = -1e9; // wat er online staat en wanneer dat is verstuurd
async function stuurWeek() {
  if (!klok.echt || S.straf) return; const nr = weekNr(), n = mijnWeek(); if (weekUit?.nr !== nr) { const w = await aanmelden(); weekUit = { nr, n: getal((await online(`week/w${nr}/${w.id}`))?.n) }; } if (n === weekUit.n || performance.now() - weekT < 27e3) return;
  const naar = Math.min(n, weekUit.n + 600); weekT = performance.now(); await zet2(`week/w${nr}/${wie.id}`, { n: naar, t: SV }); weekUit = { nr, n: naar };
}
async function vorigeWeek() { // na afloop verandert de uitslag niet meer
  const nr = weekNr() - 1, id = 'w' + nr; if (!klok.echt || nr < WEEK1 || S.prijs[id] !== undefined) return; await aanmelden(); const l = []; if (!S.straf) for (const v of rang(await online('week/' + id))) { if (l.length > 2) break; if (v.id === wie.id || !(await keur(v.id).catch(() => ({}))).straf) l.push(v); } if (!speelt || bezoek || S.prijs[id] !== undefined) return; const i = l.findIndex((v) => v.id === wie.id); S.prijs[id] = i + 1;
  if (i >= 0 && i < 3) { const k = ['bekergoud', 'bekerzilver', 'bekerbrons'][i], e = Math.round(Math.max(300, I.min * 10) / (i + 1)); S.win[k] = (S.win[k] || 0) + 1; S.eur += e; postvak.push(['gewonnen', k, `Je bent ${['eerste', 'tweede', 'derde'][i]} geworden in de weekstrijd met ${geld(l[i].n)} ${strijd(nr).wat}! ${['De beker is van jou. Gijs huilt van trots.', 'Zilver! Dat is goud zonder de zenuwen.', 'Brons! Past mooi bij bijna alles.'][i]} Je krijgt ook € ${geld(e)}.`]); } klaar();
}
async function haalWeek() { const nr = weekNr(); try { await stuurWeek(); } catch (e) { if (!/401/.test(e.message)) throw e; } const d = await online('week/w' + nr) || {}; for (const v of rang(d).slice(0, 6)) if (v.id !== wie.id && (await keur(v.id).catch(() => ({}))).straf) delete d[v.id]; standen = { nr, d }; }
BLAD.week = () => {
  const h = keus('week'); if (spelFout) return ['Weekstrijd', h + `<p class="let">${spelFout}</p><div class="rij">${knop('week', 'Opnieuw proberen')}</div>`]; if (!standen || standen.nr !== weekNr()) return ['Weekstrijd', h + '<p>De scheidsrechter telt nog even...</p>'];
  const W = strijd(standen.nr), eigen = mijnWeek(), l = rang({ ...standen.d, ...(wie && eigen && !S.straf ? { [wie.id]: { n: eigen, t: standen.d[wie.id]?.t || nu() } } : {}) }), e = weekEinde() - nu(), d = Math.floor(e / 864e5), volgende = strijd(standen.nr + 1);
  return ['Weekstrijd', `${h}<div class="regel">${kop(W.w)}<span><strong>${W.t}</strong><small>${W.z}</small></span></div>${W.tel.startsWith('oogst:') && standen.nr > WEEK1 ? '<p>Per 45 seconden tellen hooguit 50 akkers mee. De rest is voor de lol.</p>' : ''}${S.straf ? '<p class="let">Je zit op het strafbankje en doet niet mee.</p>' : ''}<p>Nog ${d ? `${d} ${d === 1 ? 'dag' : 'dagen'} en ${Math.floor(e % 864e5 / 36e5)} uur` : duur(e)}. De top 3 wint een beker voor in het dorp.</p>${l.length ? l.map((v, i) => `<div class="stand ${v.id === wie?.id ? 'ik' : ''}"><b>${i + 1}</b><strong>${naamVan(v.id)}</strong><span>${geld(v.n)} ${W.wat}</span></div>`).join('') : '<p>Nog niemand heeft gescoord. Dit is je kans.</p>'}${eigen ? '' : '<p>Jij staat nog op nul. Dat kan beter.</p>'}<small>Volgende week: ${volgende.t.toLowerCase()}</small>`];
};

/* ---------- Streken ---------- */
const spookVarken = (n, soort, bij) => { for (let i = 0; i < n; i++) gasten.push({ soort, bij }); vulPoppen(); };
function uitvoeren(soort, bij) { if (soort === 'polonaise') { feestje(140); for (const p of poppen) zeg(p, kiesUit(['POLONAISE!', 'Handen op de schouders!', 'Wie stuurt er?', 'Mijn schoen!'])); } else spookVarken(STREEK[soort].n, soort, bij); }
function vangGast(p) { const a = Math.max(20, Math.round(I.min / 4)); S.eur += a; tel('gevangen'); gasten = gasten.filter((e) => e !== p.gast); poppen = poppen.filter((e) => e !== p); meld((p.kab ? kiesUit(['Kabouter gevangen! Er zat geld onder de muts:', 'Hij staarde tot het laatst. Vindersloon:']) : kiesUit(['Varken terug in de aanhanger. Vindersloon:', 'Hebbes! Dit varken had de portemonnee nog bij zich:'])) + ` € ${geld(a)}`); if (!gasten.length) feestje(50); klaar(); }
BLAD.streken = () => ['Streek uithalen', `<p>Wat ga je doen bij ${esc(bezoekBij?.naam || '')}? Er gaat niks kapot. Alleen de rust.</p>${Object.entries(STREEK).map(([k, D]) => `<div class="regel">${ic(k === 'varken' ? 'vlees' : k === 'kabouter' ? 'mens' : 'ster')}<span><strong>${D.t}</strong><small>${D.z}</small></span>${knop('haaluit:' + k, 'Doen')}</div>`).join('')}`];
BLAD.streek = (naam, id, soort) => ['Er is iemand geweest!', `<p class="ballon">${esc(naam)} ${STREEK[soort].in}</p><div class="rij">${knop('sluit', soort === 'polonaise' ? 'Meedoen' : 'Vangen!')}${knop('wraak:' + id, 'Neem wraak', 'licht')}</div>`];
BLAD.gewonnen = (k, t) => ['Gewonnen!', `<div class="groot"><img src="${plaatje(k)}" alt=""></div><p class="ballon">${t}</p><div class="rij">${kan(k) ? knop('bouw:' + k, 'Zet in je dorp') : ''}${knop('sluit', 'Later', 'licht')}</div>`];
async function haalStreken() {
  const w = await aanmelden(), d = await online('streken/' + w.id) || {}; if (!speelt || bezoek) return; const l = Object.entries(d).filter(([id, v]) => v && Object.hasOwn(STREEK, v.soort) && +v.t > (S.streek[id] || 0)).sort((a, b) => a[1].t - b[1].t).slice(-5); if (!l.length) return; await namen(); if (!speelt || bezoek) return;
  for (const [id, v] of l) { S.streek[id] = +v.t; postvak.push(['streek', vrienden?.find((e) => e.id === id)?.naam || 'Een onbekende grapjas', id, v.soort]); } bewaar();
}
async function open2(b, haal) { const eerst = b === 'samen' ? !projecten : !standen; spelFout = ''; toon([b], !eerst && blad?.[0] === b); try { await aanmelden(); await Promise.all([namen(), haal()]); } catch (e) { spelFout = foutTekst(e); } if (blad?.[0] === b) toon([b], true); }
Object.assign(DOE, {
  samen() { return open2('samen', haalProjecten); }, week() { return open2('week', haalWeek); },
  async geef(m) {
    const P = huidig(), a = P && kanGeven(P, m); if (!a || bezigGeven) return; if (S.straf) return meld('Herman: “Alleen eerlijke stenen. Deze zijn nog warm van het kopiëren.”'); bezigGeven = true; toon(['samen'], true); const D = S, voor = getal(projecten[P.id]?.[wie.id]?.[m]); let gelukt = false, fout = '';
    try { await zet2(`project/${P.id}/${wie.id}`, { ...projecten[P.id]?.[wie.id], [m]: voor + a, t: SV }); gelukt = true; } catch (e) { fout = e.message; }
    try { await haalProjecten(); if (!gelukt) gelukt = getal(projecten[P.id]?.[wie.id]?.[m]) >= voor + a; else if (getal(projecten[P.id]?.[wie.id]?.[m]) < voor + a) (projecten[P.id] ||= {})[wie.id] = { ...projecten[P.id]?.[wie.id], [m]: voor + a }; } catch { if (gelukt) (projecten[P.id] ||= {})[wie.id] = { ...projecten[P.id]?.[wie.id], [m]: voor + a }; }
    if (gelukt) { D.mat[m] = Math.max(0, (D.mat[m] || 0) - a); if (D === S) { tel('geef', a); vriend(P.w); klaar(); } meld(`${a} ${MAT[m].naam.toLowerCase()} gebracht. ${kiesUit(['Er wordt geklapt!', 'Herman tilt mee. Met de ogen.', 'Wat een held.', 'Niemand helpt met uitladen.'])}`); } else meld(/401/.test(fout) ? 'Rustig aan! Even wachten met de volgende lading.' : 'Er is geen verbinding. Je hebt alles nog.');
    setTimeout(() => { bezigGeven = false; if (blad?.[0] === 'samen') toon(['samen'], true); }, gelukt || /401/.test(fout) ? 6500 : 500); if (blad?.[0] === 'samen') toon(['samen'], true);
  },
  streken() { if (scene !== 'buiten') { wissel('buiten'); bezoekKnop(); } toon(['streken']); },
  async haaluit(k) { const v = bezoekBij; if (!v || !Object.hasOwn(STREEK, k)) return; sluit(); try { await zet2(`streken/${v.id}/${(await aanmelden()).id}`, { soort: k, t: SV }); } catch (e) { return meld(/401/.test(e.message) ? `Je hebt ${v.naam} net al te pakken gehad. Over een paar uur weer.` : 'Er is geen verbinding. De varkens blijven thuis.'); } if (!bezoek || bezoekBij !== v) return; uitvoeren(k, v.id); tel2('streek'); meld(`${STREEK[k].doe}! ${v.naam} ziet het bij het volgende bezoek.`); },
  async wraak(id) { sluit(); try { await namen(); } catch { } const i = vrienden?.findIndex((v) => v.id === id) ?? -1; if (i < 0) return meld('De dader is spoorloos verdwenen'); await DOE.bezoek(i); if (bezoek) toon(['streken']); },
});
const tel2 = (k) => { bezoek.tel[k] = (bezoek.tel[k] || 0) + 1; }; // tellen in je eigen dorp terwijl je op bezoek bent
async function rondje() { if (!speelt || bezoek || document.hidden || !klok.echt) return; strafCheck(); for (const f of [vorigeWeek, stuurWeek, haalStreken]) try { await f(); } catch { } }
if (samenAan()) {
  setInterval(rondje, 45000); setInterval(() => { if (!speelt || bezoek || blad || modus || !postvak.length) return; const b = postvak.shift(); if (b[0] === 'streek') { if (scene !== 'buiten') wissel('buiten'); uitvoeren(b[3]); } else feestje(140); toon(b); }, 1500); setTimeout(rondje, 6000);
  setTimeout(() => { if (speelt && !bezoek) haalProjecten().catch(() => { }); }, 12000); setInterval(() => { if (speelt && !bezoek && !document.hidden) haalProjecten().then(() => { if (blad?.[0] === 'samen') toon(['samen'], true); }).catch(() => { }); }, 12e4);
}
