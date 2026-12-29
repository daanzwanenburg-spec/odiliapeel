// Samen spelen: elk apparaat krijgt een anoniem account, bewaart zijn eigen dorp online en kan die van anderen bekijken.
const WIE = 'odiliapeel-wie', samenAan = () => !!(SAMEN.db && SAMEN.sleutel);
let wie = null, vrienden = null, vriendFout = '', verstuurd = '', bezigMet = null;
const post = async (u, b) => { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(12000) }); const d = await r.json(); if (!r.ok) throw Object.assign(Error(d.error?.message || r.status), { status: r.status }); return d; };
function aanmelden() { return bezigMet ||= meldAan().finally(() => bezigMet = null); }
async function meldAan() {
  if (wie && wie.tot > Date.now() + 6e4) return wie; let oud = wie?.ververs; if (!oud) try { oud = localStorage.getItem(WIE); } catch { }
  let d; if (oud) try { const r = await post('https://securetoken.googleapis.com/v1/token?key=' + SAMEN.sleutel, { grant_type: 'refresh_token', refresh_token: oud }); d = { id: r.user_id, pas: r.id_token, ververs: r.refresh_token, sec: r.expires_in }; } catch (e) { if (!/TOKEN|USER/.test(e.message)) throw e; }
  if (!d) { const r = await post('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + SAMEN.sleutel, { returnSecureToken: true }); d = { id: r.localId, pas: r.idToken, ververs: r.refreshToken, sec: r.expiresIn }; }
  try { localStorage.setItem(WIE, d.ververs); } catch { } return wie = { ...d, tot: Date.now() + d.sec * 1000 };
}
async function online(pad, opties = {}) { const w = await aanmelden(), r = await fetch(`${SAMEN.db.replace(/\/$/, '')}/${pad}.json?auth=${w.pas}`, { signal: AbortSignal.timeout(12000), ...opties }); if (!r.ok) throw Error('database ' + r.status); return r.json(); }
// Sfeer van dubbele bijzondere gebouwen: die telt niet mee in de ranglijst
const dubbelSfeer = (l) => { const n = {}; let a = 0; for (const o of Array.isArray(l) ? l : []) if (BIJZONDER.includes(o?.k)) { n[o.k] = (n[o.k] || 0) + 1; if (n[o.k] > 1) a += DING[o.k].sfeer; } return a; };
// Het strafbankje. Alleen dorpen die onmogelijk eerlijk gebouwd kunnen zijn; bij twijfel telt een dorp gewoon mee.
const GROEISTART = Date.UTC(2026, 11, 27, 7, 38), EERSTE_WOL = Date.UTC(2027, 0, 1, 23); // sinds wanneer je kunt verbeteren, en de eerste schapendag
const bouwUren = (l) => (Array.isArray(l) ? l : []).reduce((a, o) => a + (o?.n > 1 ? GROEI.tijd.slice(0, Math.min(5, o.n) - 1).reduce((x, y) => x + y, 0) : 0), 0) / 3600;
const onmogelijk = (d) => !!d?.straf || klok.echt && ((d?.af || []).includes('wol-40') && nu() < EERSTE_WOL || bouwUren(d?.dingen) / GROEI.ploegen / 2 > (nu() - GROEISTART) / 36e5 + 1); // twee ploegen, en Marijn maakt alles twee keer zo snel
const gekeurd = {};
async function keur(id, k = '') { return gekeurd[id + k] ??= await online('dorp/' + id).then((t) => { const d = JSON.parse(t); return { straf: onmogelijk(d), aftrek: dubbelSfeer(d?.dingen) }; }); }
async function eerlijk(v) { if (v.punten < (v.r === 2 ? 2500 : 1000)) return; try { const g = await keur(v.id, '-' + v.punten); v.straf = g.straf; if (v.r !== 2) v.punten = Math.max(0, v.punten - g.aftrek); } catch { } }
// Namen die de beheerder heeft aangepast: account, oude naam, nieuwe naam. Geldt alleen zolang iemand nog zo heet.
const ANDERS = [['tgiwQyEVRSddzC0pgXjL1KrEFao2', 'stink spel', 'Grieswald'], ['uITMTJbvJ8QpEKAvcYIUm4Cr5xo2', 'Bartje waar is c', 'Arie Nooijen']], anders = (id, naam) => ANDERS.find((e) => e[0] === id && e[1] === naam)?.[2] || naam;
async function leesLijst() {
  const l = Object.entries(await online('lijst') || {}).filter(([, v]) => v && typeof v.naam === 'string').map(([id, v]) => ({ id, naam: anders(id, v.naam.slice(0, 16)), r: v.r, punten: heel(v.punten, 0, 1e6), mensen: heel(v.mensen, 0, 9999), fase: heel(v.fase, 0, FASE.length - 1), kijk: kijkOk(v.kijk), t: +v.t || 0 }));
  await Promise.all(l.map(eerlijk)); return l.sort((a, b) => !!a.straf - !!b.straf || b.punten - a.punten);
}
const mijnAf = () => TAAK.slice(0, S.taak).map((t) => t.id);
function strafCheck() { // ook in je eigen dorp. Zet je een eerlijke versie terug, dan is de straf vanzelf weg
  if (!speelt || bezoek || !klok.echt) return; if (!S.straf && onmogelijk({ dingen: S.dingen, af: mijnAf() })) { S.straf = 1; bewaar(); } if (S.straf && strafGezien !== S) { strafGezien = S; postvak.push(['betrapt']); }
}
let strafGezien = null;
BLAD.betrapt = () => ['Betrapt!', `<div class="praat">${kop('tieneke')}<p class="ballon">Dit dorp kan niet kloppen! Ik heb met Herman gebeld en die heeft hier nog nooit een steen gelegd.</p></div><p>Je zit op het strafbankje. Je doet niet mee in de ranglijst, wint geen bekers en Herman neemt je bakstenen niet aan. Het dorp zal het je laten weten ook.</p><p>Alles staat er nog. Met een eerlijk dorp ben je meteen weer vrij: zet een eerdere versie terug of begin opnieuw.</p><div class="rij">${knop('blad:meer', 'Eerdere versies')}${knop('sluit', 'Ik schaam me', 'licht')}</div>`];
const punten = () => Math.floor(I.bewoners * 10 + I.sfeer - dubbelSfeer(S.dingen) + Math.min(I.gez, 200) + S.taak * 20);
// Alleen wat een bezoeker nodig heeft, anders past een vol dorp niet in de database
const slank = ({ k, x, y, r, n, eigen, scheef, gewas, s, d, big, werk }) => ({ k, x, y, r: r || undefined, n, eigen, scheef, gewas: gewas || undefined, s: gewas ? s : undefined, d: gewas ? d : undefined, big, v: werk?.v });
async function verstuur() {
  if (!samenAan() || !speelt || bezoek) return; if (wie && anders(wie.id, S.naam) !== S.naam) { S.naam = anders(wie.id, S.naam); klaar(); } const w = JSON.stringify({ dingen: S.dingen.map(slank), binnen: S.binnen.map(slank), grond: S.grond, schapen: S.schapen.length, kamer: S.kamer, taak: S.taak, af: mijnAf(), straf: S.straf || undefined, kijk: S.kijk }), rij = { naam: S.naam, punten: punten(), r: 2, mensen: I.bewoners, fase: fase(), kijk: S.kijk, t: { '.sv': 'timestamp' } }, k = w + rij.punten + S.naam; if (k === verstuurd) return;
  try { const u = await aanmelden(); await online('', { method: 'PATCH', body: JSON.stringify({ ['lijst/' + u.id]: rij, ['dorp/' + u.id]: w }) }); verstuurd = k; } catch { }
}
// Gegevens van anderen worden eerst nagekeken en opgeschoond
const kleurOk = (c, r) => /^#[0-9a-f]{6}$/i.test(c) ? c : r, heel = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0));
const kijkOk = (k) => ({ h: kleurOk(k?.h, '#f0c29b'), k: kleurOk(k?.k, '#7a4a24'), s: heel(k?.s, 0, 3), shirt: kleurOk(k?.shirt, '#2f6fae') });
function dingenOk(l, m, n) {
  return (Array.isArray(l) ? l : []).slice(0, 2500).filter((o) => o && Object.hasOwn(DING, o.k) && DING[o.k].m === m).map((o, i) => { const r = heel(o.r, 0, richtingen(o.k) - 1), D = DING[o.k], u = { id: i + 1, k: o.k, r, x: heel(o.x, 0, n - (r % 2 ? D.d : D.w)), y: heel(o.y, 0, n - (r % 2 ? D.w : D.d)), t: +o.t || 0 }; if (o.eigen) u.eigen = 1; if (D.groei && !o.eigen && o.n > 1) u.n = heel(o.n, 1, 5); if (o.k === 'kunst') u.werk = { v: heel(o.v, 0, 7), titel: 'Zonder titel' }; if (o.scheef) u.scheef = o.scheef < 0 ? -1 : 1; if (o.k === 'akker' && Object.hasOwn(GEWAS, o.gewas)) Object.assign(u, { gewas: o.gewas, s: +o.s || 0, d: +o.d || 0 }); if (o.k === 'stal') u.big = (Array.isArray(o.big) ? o.big : []).slice(0, 12).map((b) => ({ s: +b?.s || 0 })); return u; });
}
async function haalVrienden() {
  vriendFout = ''; try { await verstuur(); vrienden = await leesLijst(); } catch { vriendFout = 'Er is geen verbinding. Probeer het zo nog eens.'; }
  if (blad?.[0] === 'vrienden') toon(blad, true);
}
const geleden = (t) => { const m = Math.floor((nu() - t) / 6e4); return m < 5 ? 'net nog gespeeld' : m < 60 ? `${m} min geleden` : m < 1440 ? `${Math.floor(m / 60)} uur geleden` : `${Math.floor(m / 1440)} ${m < 2880 ? 'dag' : 'dagen'} geleden`; };
BLAD.vrienden = () => ['Vrienden', `${keus('vrienden')}<p>Wie heeft het mooiste dorp? Tik op iemand om te gaan gluren. Tieneke doet het ook.</p>${vriendFout ? `<p class="let">${vriendFout}</p><div class="rij">${knop('ververs', 'Opnieuw proberen')}</div>` : !vrienden ? '<p>Even kijken wie er thuis is...</p>' : vrienden.map((v, i) => `${v.straf && !vrienden[i - 1]?.straf ? '<h3>Het strafbankje van Tieneke</h3><p>Deze dorpen kunnen niet kloppen. Zelfs Herman weet van niks, en die bouwt hier alles.</p>' : ''}<button class="vriend" ${v.id === wie?.id ? 'disabled' : `data-a="bezoek:${i}"`}><b>${v.straf ? '-' : i + 1}</b>${portret(v.kijk, '#cfe8f2')}<span><strong>${esc(v.naam)}${v.id === wie?.id ? ' (jij)' : ''}</strong><small>${FASE[v.fase][0]}, ${v.mensen} ${v.mensen === 1 ? 'inwoner' : 'inwoners'}</small><small>${geleden(v.t)}</small></span><em>${v.straf ? '0' : geld(v.punten)}<small>punten</small></em></button>`).join('')}${vrienden?.length === 1 ? '<p>Je bent nog alleen. Lekker rustig, maar je wint wel erg makkelijk.</p>' : ''}<div class="rij">${knop('uitnodigen', 'Nodig vrienden uit')}</div><small>Punten: 10 per inwoner, 20 per opdracht, plus je sfeer en gezelligheid.</small>`];
Object.assign(DOE, {
  vrienden() { vrienden = null; toon(['vrienden']); haalVrienden(); }, ververs() { DOE.vrienden(); },
  async bezoek(i) {
    const v = vrienden?.[+i]; if (!v || bezoek) return; meld(`Onderweg naar ${v.naam}...`); let d; try { d = JSON.parse(await online('dorp/' + v.id)); if (!d) throw 0; } catch { return meld('Er doet niemand open. Probeer het zo nog eens.'); } if (bezoek) return;
    while (race?.bezig) raceStap(.1); vonken = []; if (scene !== 'buiten') wissel('buiten'); bewaar(); const gast = nieuw(v.naam, kijkOk(d.kijk)); gast.taak = taakVan(d); gast.straf = v.straf ? 1 : 0; gast.kamer = heel(d.kamer, 0, KAMER.length - 1); gast.dingen = dingenOk(d.dingen, 'buiten', FASE[fase(gast.taak)][2] + (gast.grond = heel(d.grond, 0, GROND.length)) * 2); gast.schapen = Array.from({ length: heel(d.schapen, 0, 12) }, () => ({ s: 0 })); gast.binnen = dingenOk(d.binnen, 'binnen', KAMER[gast.kamer]);
    bezoek = S; S = gast; bezoekBij = v; gasten = gasten.filter((e) => !e.bij); document.body.classList.add('bezoek'); $('bezoeknaam').textContent = `Op bezoek bij ${v.naam}`; $('bezoekin').hidden = !S.dingen.some((o) => o.eigen); $('meld').hidden = true; poppen = []; wissel('buiten'); bezoekKnop();
  },
  gluur() { wissel(scene === 'buiten' ? 'binnen' : 'buiten'); bezoekKnop(); },
  naarhuis() { sluit(); gasten = gasten.filter((e) => !e.bij); S = bezoek; bezoek = null; document.body.classList.remove('bezoek'); poppen = []; wissel('buiten'); },
  async uitnodigen() { const t = `Kom bouwen in Odiliapeel! ${location.origin + location.pathname}`; if (navigator.share) try { return await navigator.share({ text: t }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t); meld('Link gekopieerd, plak hem in WhatsApp'); } catch { meld(t); } },
});
const bezoekKnop = () => $('bezoekin').textContent = scene === 'buiten' ? 'Binnen gluren' : 'Naar buiten';
if (samenAan()) { $('vriendknop').hidden = false; setInterval(verstuur, 45000); document.addEventListener('visibilitychange', () => { if (document.hidden) verstuur(); }); }
