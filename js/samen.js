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
const nageteld = {}; // spelers met een oudere versie sturen nog de oude puntentelling; die rekenen we hier om
async function eerlijk(v) { if (v.r === 2 || v.punten < 1000) return; const k = v.id + v.t; try { nageteld[k] ??= dubbelSfeer(JSON.parse(await online('dorp/' + v.id)).dingen); v.punten = Math.max(0, v.punten - nageteld[k]); } catch { } }
const punten = () => Math.floor(I.bewoners * 10 + I.sfeer - dubbelSfeer(S.dingen) + Math.min(I.gez, 200) + S.taak * 20);
// Alleen wat een bezoeker nodig heeft, anders past een vol dorp niet in de database
const slank = ({ k, x, y, r, n, eigen, scheef, gewas, s, d, big, werk }) => ({ k, x, y, r: r || undefined, n, eigen, scheef, gewas: gewas || undefined, s: gewas ? s : undefined, d: gewas ? d : undefined, big, v: werk?.v });
async function verstuur() {
  if (!samenAan() || !speelt || bezoek) return; const w = JSON.stringify({ dingen: S.dingen.map(slank), binnen: S.binnen.map(slank), grond: S.grond, schapen: S.schapen.length, kamer: S.kamer, taak: S.taak, af: TAAK.slice(0, S.taak).map((t) => t.id), kijk: S.kijk }), rij = { naam: S.naam, punten: punten(), r: 2, mensen: I.bewoners, fase: fase(), kijk: S.kijk, t: { '.sv': 'timestamp' } }, k = w + rij.punten + S.naam; if (k === verstuurd) return;
  try { const u = await aanmelden(); await online('', { method: 'PATCH', body: JSON.stringify({ ['lijst/' + u.id]: rij, ['dorp/' + u.id]: w }) }); verstuurd = k; } catch { }
}
// Gegevens van anderen worden eerst nagekeken en opgeschoond
const kleurOk = (c, r) => /^#[0-9a-f]{6}$/i.test(c) ? c : r, heel = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0));
const kijkOk = (k) => ({ h: kleurOk(k?.h, '#f0c29b'), k: kleurOk(k?.k, '#7a4a24'), s: heel(k?.s, 0, 3), shirt: kleurOk(k?.shirt, '#2f6fae') });
function dingenOk(l, m, n) {
  return (Array.isArray(l) ? l : []).slice(0, 2500).filter((o) => o && Object.hasOwn(DING, o.k) && DING[o.k].m === m).map((o, i) => { const r = heel(o.r, 0, richtingen(o.k) - 1), D = DING[o.k], u = { id: i + 1, k: o.k, r, x: heel(o.x, 0, n - (r % 2 ? D.d : D.w)), y: heel(o.y, 0, n - (r % 2 ? D.w : D.d)), t: +o.t || 0 }; if (o.eigen) u.eigen = 1; if (D.groei && !o.eigen && o.n > 1) u.n = heel(o.n, 1, 5); if (o.k === 'kunst') u.werk = { v: heel(o.v, 0, 7), titel: 'Zonder titel' }; if (o.scheef) u.scheef = o.scheef < 0 ? -1 : 1; if (o.k === 'akker' && Object.hasOwn(GEWAS, o.gewas)) Object.assign(u, { gewas: o.gewas, s: +o.s || 0, d: +o.d || 0 }); if (o.k === 'stal') u.big = (Array.isArray(o.big) ? o.big : []).slice(0, 12).map((b) => ({ s: +b?.s || 0 })); return u; });
}
async function haalVrienden() {
  vriendFout = ''; try { await verstuur(); const d = await online('lijst') || {}; const l = Object.entries(d).filter(([, v]) => v && typeof v.naam === 'string').map(([id, v]) => ({ id, naam: v.naam.slice(0, 16), r: v.r, punten: heel(v.punten, 0, 1e6), mensen: heel(v.mensen, 0, 9999), fase: heel(v.fase, 0, FASE.length - 1), kijk: kijkOk(v.kijk), t: +v.t || 0 })); await Promise.all(l.map(eerlijk)); vrienden = l.sort((a, b) => b.punten - a.punten); } catch { vriendFout = 'Er is geen verbinding. Probeer het zo nog eens.'; }
  if (blad?.[0] === 'vrienden') toon(blad, true);
}
const geleden = (t) => { const m = Math.floor((nu() - t) / 6e4); return m < 5 ? 'net nog gespeeld' : m < 60 ? `${m} min geleden` : m < 1440 ? `${Math.floor(m / 60)} uur geleden` : `${Math.floor(m / 1440)} ${m < 2880 ? 'dag' : 'dagen'} geleden`; };
BLAD.vrienden = () => ['Vrienden', `${keus('vrienden')}<p>Wie heeft het mooiste dorp? Tik op iemand om te gaan gluren. Tieneke doet het ook.</p>${vriendFout ? `<p class="let">${vriendFout}</p><div class="rij">${knop('ververs', 'Opnieuw proberen')}</div>` : !vrienden ? '<p>Even kijken wie er thuis is...</p>' : vrienden.map((v, i) => `<button class="vriend" ${v.id === wie?.id ? 'disabled' : `data-a="bezoek:${i}"`}><b>${i + 1}</b>${portret(v.kijk, '#cfe8f2')}<span><strong>${esc(v.naam)}${v.id === wie?.id ? ' (jij)' : ''}</strong><small>${FASE[v.fase][0]}, ${v.mensen} ${v.mensen === 1 ? 'inwoner' : 'inwoners'}</small><small>${geleden(v.t)}</small></span><em>${geld(v.punten)}<small>punten</small></em></button>`).join('')}${vrienden?.length === 1 ? '<p>Je bent nog alleen. Lekker rustig, maar je wint wel erg makkelijk.</p>' : ''}<div class="rij">${knop('uitnodigen', 'Nodig vrienden uit')}</div><small>Punten: 10 per inwoner, 20 per opdracht, plus je sfeer en gezelligheid.</small>`];
Object.assign(DOE, {
  vrienden() { vrienden = null; toon(['vrienden']); haalVrienden(); }, ververs() { DOE.vrienden(); },
  async bezoek(i) {
    const v = vrienden?.[+i]; if (!v || bezoek) return; meld(`Onderweg naar ${v.naam}...`); let d; try { d = JSON.parse(await online('dorp/' + v.id)); if (!d) throw 0; } catch { return meld('Er doet niemand open. Probeer het zo nog eens.'); } if (bezoek) return;
    while (race?.bezig) raceStap(.1); vonken = []; if (scene !== 'buiten') wissel('buiten'); bewaar(); const gast = nieuw(v.naam, kijkOk(d.kijk)); gast.taak = taakVan(d); gast.kamer = heel(d.kamer, 0, KAMER.length - 1); gast.dingen = dingenOk(d.dingen, 'buiten', FASE[fase(gast.taak)][2] + (gast.grond = heel(d.grond, 0, GROND.length)) * 2); gast.schapen = Array.from({ length: heel(d.schapen, 0, 12) }, () => ({ s: 0 })); gast.binnen = dingenOk(d.binnen, 'binnen', KAMER[gast.kamer]);
    bezoek = S; S = gast; bezoekBij = v; gasten = gasten.filter((e) => !e.bij); document.body.classList.add('bezoek'); $('bezoeknaam').textContent = `Op bezoek bij ${v.naam}`; $('bezoekin').hidden = !S.dingen.some((o) => o.eigen); $('meld').hidden = true; poppen = []; wissel('buiten'); bezoekKnop();
  },
  gluur() { wissel(scene === 'buiten' ? 'binnen' : 'buiten'); bezoekKnop(); },
  naarhuis() { sluit(); gasten = gasten.filter((e) => !e.bij); S = bezoek; bezoek = null; document.body.classList.remove('bezoek'); poppen = []; wissel('buiten'); },
  async uitnodigen() { const t = `Kom bouwen in Odiliapeel! ${location.origin + location.pathname}`; if (navigator.share) try { return await navigator.share({ text: t }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t); meld('Link gekopieerd, plak hem in WhatsApp'); } catch { meld(t); } },
});
const bezoekKnop = () => $('bezoekin').textContent = scene === 'buiten' ? 'Binnen gluren' : 'Naar buiten';
if (samenAan()) { $('vriendknop').hidden = false; setInterval(verstuur, 45000); document.addEventListener('visibilitychange', () => { if (document.hidden) verstuur(); }); }
