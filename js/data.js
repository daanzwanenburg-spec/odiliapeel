// Verhoog dit getal bij elke update, en ook de ?v= in index.html. Lees eerst CLAUDE.md.
const VERSIE = 2;
// Andere sleutel voor een gebouw of meubel? Zet hier 'oud': 'nieuw'.
const HERNOEMD = {};
// Alle spelgegevens: mensen, spullen, opdrachten. Teksten en prijzen pas je hier aan.
// kijk: hoe iemand eruitziet (h=huid, k=haarkleur, s=haarstijl 0-3, pet, baard, bril, shirt)
const MENSEN = {
  william: { naam: 'William Tielemans', kort: 'William', wat: 'Bieten en aardappelen', vanaf: 0, kleur: '#c98a2b',
    kijk: { h: '#f0c29b', k: '#7a4a24', s: 1, shirt: '#c98a2b', pet: '#3f6b3a' },
    zegt: ['Die bieten worden niet vanzelf gerooid!', 'Ik heb al een halve hectare gedaan voordat jij je sokken aanhad.', 'Bieten praten niet terug. Daarom kan ik er zo goed mee.', 'Vakantie? Dat is voor mensen zonder bieten.', 'Kijk nou, wat een knoeperd. En die biet mag er ook wezen.'] },
  grobouw: { naam: 'Grobouw', kort: 'Grobouw', wat: 'Alle bouwmaterialen', vanaf: 4, kleur: '#2f6fae',
    kijk: { h: '#e8b48c', k: '#2d2420', s: 0, shirt: '#2f6fae', pet: '#f4c430' },
    zegt: ['Meet twee keer, zaag één keer, kom drie keer terug.', 'Hout genoeg. Alleen niet voor je kop, hoop ik.', "Je zegt 'een paar plankjes' en dan sta je hier met een aanhanger.", 'Wij hebben alles. Behalve wat je vergeten bent op te schrijven.', 'Dakpannen? Die vliegen hier de deur uit. Vooral met windkracht 9.'] },
  herman: { naam: 'Herman Straatman', kort: 'Herman', wat: 'Bouwt je huizen', vanaf: 4, kleur: '#b8402a',
    kijk: { h: '#f2c7a4', k: '#8d8d8d', s: 1, shirt: '#b8402a', bril: 1 },
    zegt: ['Hebben jullie ook dorst?', 'Waterpas is een mening.', 'Eerst wat drinken, dan de fundering. Of andersom, dat maakt niet uit.', 'Scheef? Nee hoor, de rest van het dorp staat scheef.', 'Ik zie een muur en ik krijg dorst. Raar is dat, hè?'] },
  walter: { naam: 'Walter van Roosmalen', kort: 'Walter', wat: 'Putten en water in huis', vanaf: 6, kleur: '#2a93a8',
    kijk: { h: '#efbf98', k: '#5a3a22', s: 2, shirt: '#2a93a8', baard: 1 },
    zegt: ['Diep genoeg graven, dan komt het vanzelf. Of je bent in Australië.', 'Ik zit vaak in de put, maar ik word er vrolijk van.', 'Water in huis? Graag via de kraan, niet via het dak.', 'Ik ruik water. Of jij hebt in je broek geplast.', 'Zonder mij stond je je tanden te poetsen met limonade.'] },
  zwaan: { naam: 'Tuincentrum De Zwaan', kort: 'De Zwaan', wat: 'Planten en interieur', vanaf: 6, kleur: '#3d8b4f',
    kijk: { h: '#f5cdb0', k: '#d9a441', s: 3, shirt: '#3d8b4f' },
    zegt: ['Je komt voor één plantje en gaat weg met een volle aanhanger.', 'Water geven, hè. Niet verzuipen.', 'Deze plant kan niet dood. Jij krijgt hem toch dood, let maar op.', 'Een kabouter erbij? Niemand gaat hier ooit weg zonder spijt.', 'Nee, die is van plastic. Je geeft hem al drie weken water.'] },
  topslag: { naam: 'Topslag', kort: 'Topslag', wat: 'Opslagruimte', vanaf: 6, kleur: '#e2711d',
    kijk: { h: '#dca67c', k: '#1f1a17', s: 1, shirt: '#e2711d' },
    zegt: ['Weggooien? Ben je gek. Dat komt over veertig jaar nog van pas.', 'Wat zit er in container 7? Dat vraag je beter niet.', 'Je hebt geen rommel, je hebt een verzameling.', 'Er staat hier nog een hometrainer. Ongebruikt, natuurlijk.', 'Past makkelijk. En anders duwen we.'] },
  frenk: { naam: 'Frenk van de Laar', kort: 'Frenk', wat: 'Banken en stoelen', vanaf: 8, kleur: '#8a4f9e',
    kijk: { h: '#f0c29b', k: '#4a2f1b', s: 2, shirt: '#8a4f9e' },
    zegt: ['Ga zitten. Nee, niet daar, die is verkocht.', 'Deze bank is zo lekker dat er vorige week iemand is blijven wonen.', 'Staan is gewoon zitten voor mensen zonder smaak.', 'Ik test ze allemaal zelf. Zwaar werk, vooral na de lunch.', 'Hoekbank? Dan heb je eindelijk een plek voor je schoonfamilie: de hoek.'] },
  wassenberg: { naam: 'Wassenberg Volkel', kort: 'Wassenberg', wat: 'Bestrating', vanaf: 10, kleur: '#6b7680',
    kijk: { h: '#e8b48c', k: '#a8662f', s: 0, shirt: '#6b7680', pet: '#c0392b' },
    zegt: ['Strak in het zand. Net als ik na de kermis.', 'Klinkers heb ik zat. Medeklinkers moet je ergens anders halen.', 'Een oprit zegt alles over een mens. Die van jou zegt: modder.', 'Wat zeg je? Ik versta je niet, er vliegt een straaljager over.', 'Dit ligt er over dertig jaar nog. De buurman ook, vermoedelijk.'] },
  roy: { naam: 'Roy van Dijk', kort: 'Roy', wat: 'Lijm en metselwerk', vanaf: 10, kleur: '#a65a3a',
    kijk: { h: '#efbf98', k: '#c9742c', s: 1, shirt: '#a65a3a', baard: 1 },
    zegt: ['Ik heb iets met lijm. Ik kom er niet meer los van.', 'Steen op steen. En af en toe op mijn teen.', 'Voegen is een vak. Me ergens naar voegen, dat lukt minder.', 'Vorige week mijn mouw vastgelijmd. Toch maar doorgewerkt.', 'Recht is recht. Behalve als Herman heeft geholpen.'] },
  geert: { naam: 'Geert Manders', kort: 'Geert', wat: 'Varkens en vlees', vanaf: 14, kleur: '#d0607a',
    kijk: { h: '#f2c7a4', k: '#6d6d6d', s: 0, shirt: '#3f5f8a', pet: '#d0607a' },
    zegt: ['Kijk eerst hier voordat je naar Bart rijdt. En daarna ook.', 'Ze stinken niet. Dat is de geur van geld.', 'Dit varken is slimmer dan Bart. Dat zeg ik niet, dat zegt het varken.', 'Mijn varkens krijgen elke avond een verhaaltje. Nooit over spek.', 'Ik ken ze allemaal bij naam. Die daar heet Zondag.'] },
  bart: { naam: 'Bart van de Akker', kort: 'Bart', wat: 'Varkens en vlees', vanaf: 14, kleur: '#4f8f8b',
    kijk: { h: '#f0c29b', k: '#e0b252', s: 1, shirt: '#4f8f8b' },
    zegt: ['Wat vraagt Geert? Wat een grap. Net als Geert.', 'Mijn varkens lachen meer. Vooral als Geert langsrijdt.', 'Vergelijk gerust, dan kom je vanzelf hier uit.', 'Deze heeft een diploma. Vraag me niet waarin.', 'Op dieet? Bij mij is spek een groente.'] },
  tieneke: { naam: 'Tieneke', kort: 'Tieneke', wat: 'Jaagt iedereen op', vanaf: 2, kleur: '#d4477f',
    kijk: { h: '#f5cdb0', k: '#b5532a', s: 3, shirt: '#d4477f', bril: 1 },
    zegt: ['Ik zeg niks, hoor. Maar ik weet het wel.', 'Hup hup hup, van stilstaan is nog nooit iets gegroeid!', 'Ik was even bij de buren kijken. Ze waren niet thuis, maar het was er gezellig.', 'Je hebt het niet van mij, maar iedereen heeft het van mij.', 'Als ik tegen een biet praat, groeit hij van schrik.'] },
  joep: { naam: 'Joep Tonear', kort: 'Joep', wat: 'Handeltjes met een luchtje', vanaf: 4, kleur: '#557a2b',
    kijk: { h: '#f0c29b', k: '#3a2a1c', s: 2, shirt: '#557a2b', baard: 1 },
    zegt: ['Ik heb nog wat staan. Vraag niet hoe ik eraan kom.', 'Dit is geen rommel, dit is vintage met modder.', 'Vertrouw me nou maar. Dat zei ik vorige keer ook.', 'Garantie tot aan de hoek van de straat.', 'Ik ken iemand die iemand kent met een aanhanger.'] },
  hennie: { naam: 'Hennie van de friettent', kort: 'Hennie', wat: 'Friet, en koopt je piepers', vanaf: 6, kleur: '#e0a100',
    kijk: { h: '#f2c7a4', k: '#8d8d8d', s: 1, shirt: '#fff6e6', pet: '#d63a2f' },
    zegt: ['Friet. Geen patat. Anders kun je gaan.', 'Met? Natuurlijk met. Wat is dat voor vraag.', 'Een kleine friet bestaat hier niet.', 'Salade? Er ligt een augurk op, dat telt.', 'Het vet is vers. Nou ja, van dit jaar.'] },
  gijs: { naam: 'Gijs Bruisten', kort: 'Gijs', wat: 'Organiseert de varkensrace', vanaf: 8, kleur: '#3b5fc0',
    kijk: { h: '#e8b48c', k: '#d9a441', s: 1, shirt: '#3b5fc0' },
    zegt: ['Ik heb een gouden tip. Van een varken.', 'Karbonaadje is in vorm. Letterlijk.', 'De baan is droog, de varkens niet.', 'Verliezen bestaat niet. Je geeft het geld alleen aan mij.', 'Vorige keer won er een schaap. Niemand die het zag.'] },
};
// Voorraad: v = inkoopprijs, door = leverancier, verkoop = opbrengst bij William
const MAT = {
  aard: { naam: 'Aardappelen', verkoop: 3, waarde: 3 }, biet: { naam: 'Bieten', verkoop: 6, waarde: 6 },
  hout: { naam: 'Hout', v: 6, waarde: 6, door: ['grobouw'] }, steen: { naam: 'Bakstenen', v: 8, waarde: 8, door: ['grobouw'] },
  pan: { naam: 'Dakpannen', v: 7, waarde: 7, door: ['grobouw'] }, specie: { naam: 'Metselspecie', v: 6, waarde: 6, door: ['roy'] },
  lijm: { naam: 'Lijm', v: 9, waarde: 9, door: ['roy'] }, vlees: { naam: 'Varkensvlees', v: 14, waarde: 14, door: ['geert', 'bart'] },
};
const GEWAS = { aard: { zaad: 2, oogst: 3, tijd: 36 }, biet: { zaad: 5, oogst: 4, tijd: 90 } }; // met water 2x zo snel
const BIG = { prijs: 30, voer: 2, tijd: 60, basis: 78 };
// Plaatsbare dingen. m: 'buiten' of 'binnen', w/d in tegels, h hoogte, t = vanaf opdracht
const DING = {
  akker: { naam: 'Akker', door: 'william', m: 'buiten', w: 1, d: 1, h: .4, kost: { eur: 5 }, reeks: 1, uit: 'Hier poot je aardappelen of bieten.' },
  huisje: { naam: 'Houten huisje', door: 'herman', m: 'buiten', w: 2, d: 2, h: 1.9, kost: { eur: 60, hout: 8, pan: 4 }, wonen: 2, huur: 20, uit: 'Het eerste is van jou. Elk volgend huisje geeft plek aan 2 bewoners.' },
  steenhuis: { naam: 'Stenen huis', door: 'herman', t: 12, m: 'buiten', w: 2, d: 2, h: 2.3, kost: { eur: 150, steen: 12, specie: 5, pan: 6, lijm: 2 }, wonen: 3, huur: 36, uit: 'Plek voor 3 bewoners.' },
  boerderij: { naam: 'Langgevelboerderij', door: 'herman', t: 19, m: 'buiten', w: 4, d: 2, h: 2.2, kost: { eur: 500, hout: 12, steen: 20, specie: 10, pan: 12, lijm: 4 }, wonen: 5, huur: 70, uit: 'Echt Brabants. Plek voor 5 bewoners.' },
  stal: { naam: 'Varkensstal', door: 'herman', t: 14, m: 'buiten', w: 3, d: 2, h: 1.4, kost: { eur: 90, hout: 10, steen: 4 }, uit: 'Ruimte voor 4 varkens.' },
  tent: { naam: 'Feesttent', door: 'herman', t: 19, m: 'buiten', w: 3, d: 2, h: 1.6, kost: { eur: 300, hout: 10, lijm: 2 }, sfeer: 5, uit: 'Geef een dorpsfeest met friet en vlees.' },
  winkel: { naam: 'Dorpswinkel', door: 'herman', t: 21, m: 'buiten', w: 2, d: 2, h: 1.8, kost: { eur: 600, steen: 15, specie: 6, pan: 6 }, huur: 60, sfeer: 5, uit: 'Levert vaste inkomsten op.' },
  cafe: { naam: 'Dorpscafé', door: 'herman', t: 23, m: 'buiten', w: 3, d: 2, h: 2.1, kost: { eur: 900, steen: 20, hout: 10, specie: 8, pan: 10 }, huur: 90, sfeer: 10, uit: 'Waar het dorp bij elkaar komt.' },
  speeltuin: { naam: 'Speeltuin', door: 'herman', t: 23, m: 'buiten', w: 2, d: 2, h: 1.2, kost: { eur: 250, hout: 10, lijm: 3 }, sfeer: 15, uit: 'Goed voor de sfeer.' },
  voetbal: { naam: 'Voetbalveld', door: 'herman', t: 26, m: 'buiten', w: 4, d: 3, h: .5, kost: { eur: 700, hout: 12 }, sfeer: 25, uit: 'Op zondag staat iedereen langs de lijn.' },
  kerk: { naam: 'Dorpskerk', door: 'herman', t: 27, m: 'buiten', w: 2, d: 4, h: 4.6, vast: 1, kost: { eur: 2000, steen: 40, specie: 20, pan: 20, hout: 15, lijm: 8 }, sfeer: 50, uit: 'Het hart van het dorp.' },
  friettent: { naam: 'Friettent van Hennie', door: 'hennie', m: 'buiten', w: 2, d: 1, h: 2, vast: 1, kost: { eur: 200, hout: 8 }, huur: 40, sfeer: 6, uit: 'Hennie betaalt daarna € 7 per aardappel.' },
  put: { naam: 'Waterput', door: 'walter', m: 'buiten', w: 1, d: 1, h: 1.1, kost: { eur: 90 }, uit: 'Water voor 4 huizen. Je gewassen groeien twee keer zo snel.' },
  container: { naam: 'Opslagcontainer', door: 'topslag', m: 'buiten', w: 2, d: 1, h: 1, vast: 1, kost: { eur: 120 }, opslag: 50, uit: '50 extra plekken voor je spullen.' },
  klinker: { naam: 'Rode klinkers', door: 'wassenberg', m: 'buiten', grond: 1, w: 1, d: 1, h: 0, kost: { eur: 5 }, sfeer: .5, reeks: 1, uit: 'Klassieke straat.' },
  tegel: { naam: 'Grijze tegels', door: 'wassenberg', m: 'buiten', grond: 1, w: 1, d: 1, h: 0, kost: { eur: 5 }, sfeer: .5, reeks: 1, uit: 'Strakke stoep of plein.' },
  grind: { naam: 'Grind', door: 'wassenberg', m: 'buiten', grond: 1, w: 1, d: 1, h: 0, kost: { eur: 3 }, sfeer: .3, reeks: 1, uit: 'Voor een knerpende oprit.' },
  bloem: { naam: 'Bloemen', door: 'zwaan', m: 'buiten', w: 1, d: 1, h: .4, kost: { eur: 6 }, sfeer: 1, reeks: 1, uit: '' },
  heg: { naam: 'Heg', door: 'zwaan', m: 'buiten', w: 1, d: 1, h: .6, kost: { eur: 5 }, sfeer: 1, reeks: 1, uit: '' },
  berk: { naam: 'Berk', door: 'zwaan', m: 'buiten', w: 1, d: 1, h: 2, kost: { eur: 12 }, sfeer: 2, reeks: 1, uit: '' },
  eik: { naam: 'Eik', door: 'zwaan', m: 'buiten', w: 1, d: 1, h: 2.4, kost: { eur: 25 }, sfeer: 4, reeks: 1, uit: '' },
  lantaarn: { naam: 'Lantaarnpaal', door: 'zwaan', m: 'buiten', w: 1, d: 1, h: 1.8, kost: { eur: 20 }, sfeer: 3, reeks: 1, uit: '' },
  tuinbank: { naam: 'Tuinbank', door: 'frenk', m: 'buiten', w: 1, d: 1, h: .6, kost: { eur: 18 }, sfeer: 3, reeks: 1, uit: '' },
  stoel: { naam: 'Eetkamerstoel', door: 'frenk', m: 'binnen', w: 1, d: 1, h: 1, kost: { eur: 15 }, gez: 2, uit: '' },
  fauteuil: { naam: 'Fauteuil', door: 'frenk', m: 'binnen', w: 1, d: 1, h: .9, kost: { eur: 35 }, gez: 4, uit: '' },
  bank: { naam: 'Bank', door: 'frenk', m: 'binnen', w: 2, d: 1, h: .9, kost: { eur: 60 }, gez: 7, uit: '' },
  hoekbank: { naam: 'Hoekbank', door: 'frenk', m: 'binnen', w: 3, d: 2, h: .9, kost: { eur: 140 }, gez: 14, uit: '' },
  tafel: { naam: 'Eettafel', door: 'zwaan', m: 'binnen', w: 2, d: 1, h: .8, kost: { eur: 45 }, gez: 4, uit: '' },
  plant: { naam: 'Kamerplant', door: 'zwaan', m: 'binnen', w: 1, d: 1, h: 1.2, kost: { eur: 10 }, gez: 2, uit: '' },
  lamp: { naam: 'Staande lamp', door: 'zwaan', m: 'binnen', w: 1, d: 1, h: 1.5, kost: { eur: 18 }, gez: 3, uit: '' },
  kleed: { naam: 'Vloerkleed', door: 'zwaan', m: 'binnen', plat: 1, w: 3, d: 2, h: 0, kost: { eur: 30 }, gez: 4, uit: 'Meubels mogen erop staan.' },
  kast: { naam: 'Boekenkast', door: 'zwaan', m: 'binnen', w: 1, d: 1, h: 1.7, kost: { eur: 40 }, gez: 4, uit: '' },
  tv: { naam: 'Tv-meubel', door: 'zwaan', m: 'binnen', w: 2, d: 1, h: 1.2, kost: { eur: 90 }, gez: 8, uit: '' },
  bed: { naam: 'Bed', door: 'zwaan', m: 'binnen', w: 2, d: 3, h: .8, kost: { eur: 80 }, gez: 8, uit: '' },
  keuken: { naam: 'Keuken met kraan', door: 'walter', m: 'binnen', water: 1, w: 3, d: 1, h: 1, kost: { eur: 110 }, gez: 9, uit: 'Water in huis. Je hebt wel een put nodig.' },
  bad: { naam: 'Ligbad', door: 'walter', m: 'binnen', water: 1, w: 2, d: 1, h: .6, kost: { eur: 130 }, gez: 10, uit: 'Water in huis. Je hebt wel een put nodig.' },
  haard: { naam: 'Gemetselde haard', door: 'roy', m: 'binnen', w: 2, d: 1, h: 2, kost: { eur: 80, steen: 6, specie: 3, lijm: 1 }, gez: 12, uit: '' },
};
const KAMER = [6, 8, 10];
const VERBOUW = [null, { eur: 250, steen: 10, specie: 4 }, { eur: 700, steen: 20, specie: 10, lijm: 4 }];
const FASE = [ // naam, eerste opdracht, grootte van je grond
  ['Kavel', 0, 8], ['Erf', 6, 10], ['Boerderij', 10, 12], ['Straatje', 14, 14], ['Gehucht', 19, 16], ['Buurtschap', 23, 18], ['Kerkdorp', 26, 20], ['Compleet dorp', 29, 22],
];
// id nooit veranderen: daarop onthoudt het spel wat iemand al gedaan heeft.
// Opdrachten: tel(S,I) geeft voortgang, doel is het streefgetal
const n = (k) => (S) => S.tel[k] || 0;
const TAAK = [
  { id: 'akkers', w: 'william', t: 'Leg 3 akkers aan', z: 'Zo, ben je ook eens wakker? Tik op Bouwen en leg drie akkers neer.', tel: n('zet:akker'), doel: 3, loon: 15 },
  { id: 'poot', w: 'william', t: 'Poot 3 veldjes', z: 'Tik op een akker en stop er piepers in. Groene kant boven. Grapje, dat weet zo’n pieper zelf wel.', tel: n('poot'), doel: 3, loon: 10 },
  { id: 'oogst-aard', w: 'william', t: 'Oogst 9 aardappelen', z: 'Even wachten. Niet eraan trekken, daar worden ze zenuwachtig van.', tel: n('oogst:aard'), doel: 9, loon: 20 },
  { id: 'verkoop-aard', w: 'william', t: 'Verkoop 9 aardappelen', z: 'Kom maar brengen. Je vindt me bij Mensen. Ik ben die ene die wél werkt.', tel: n('verkoop:aard'), doel: 9, loon: 60 },
  { id: 'hout-pan', w: 'grobouw', t: 'Haal 8 hout en 4 dakpannen', z: 'Jij gaat bouwen? Ha! Sorry. Nee, goed plan. Dit heb je nodig.', tel: (S) => Math.min(8, S.tel['koop:hout'] || 0) + Math.min(4, S.tel['koop:pan'] || 0), doel: 12, loon: 70 },
  { id: 'huisje', w: 'herman', t: 'Bouw je houten huisje', z: 'Hebben jullie ook dorst? O ja, dat huis. Materiaal erbij en ik begin.', tel: n('zet:huisje'), doel: 1, loon: 90 },
  { id: 'put', w: 'walter', t: 'Laat een put slaan', z: 'Je begint te ruiken. Tijd voor water.', tel: n('zet:put'), doel: 1, loon: 60 },
  { id: 'tuin', w: 'zwaan', t: 'Plant 4 dingen in je tuin', z: 'Wat een kale boel. Zelfs de mollen zijn vertrokken.', tel: (S) => ['bloem', 'heg', 'berk', 'eik'].reduce((a, k) => a + (S.tel['zet:' + k] || 0), 0), doel: 4, loon: 50 },
  { id: 'zitten', w: 'frenk', t: 'Zet een bank of stoel in huis', z: 'Zit je nou op een emmer? Tik op je huis, ga naar binnen en zet er iets fatsoenlijks neer.', tel: (S) => ['stoel', 'fauteuil', 'bank', 'hoekbank'].reduce((a, k) => a + (S.tel['zet:' + k] || 0), 0), doel: 1, loon: 60 },
  { id: 'gezellig', w: 'zwaan', t: 'Maak het binnen gezellig', z: 'Het lijkt hier wel een wachtkamer. Haal 12 punten gezelligheid.', tel: (S, I) => Math.floor(I.gez), doel: 12, loon: 80 },
  { id: 'bestrating', w: 'wassenberg', t: 'Leg 8 stukken bestrating', z: 'Ik ben net een laars kwijtgeraakt in je voortuin. Bestrating, nu.', tel: (S) => ['klinker', 'tegel', 'grind'].reduce((a, k) => a + (S.tel['zet:' + k] || 0), 0), doel: 8, loon: 70 },
  { id: 'specie-lijm', w: 'roy', t: 'Haal 5 specie en 2 lijm', z: 'Eet de lijm niet op. Dat moet ik zeggen, van vorige keer.', tel: (S) => Math.min(5, S.tel['koop:specie'] || 0) + Math.min(2, S.tel['koop:lijm'] || 0), doel: 7, loon: 120 },
  { id: 'steenhuis', w: 'herman', t: 'Bouw een stenen huis', z: 'Stenen en pannen bij Grobouw, specie en lijm bij Roy, drinken bij mij.', tel: n('zet:steenhuis'), doel: 1, loon: 150 },
  { id: 'bewoners-4', w: 'walter', t: 'Krijg je eerste bewoners', z: 'Mensen komen pas als er water en sfeer is. Nu is er vooral jij. Zorg voor 4 inwoners.', tel: (S, I) => I.bewoners, doel: 4, loon: 100 },
  { id: 'stal', w: 'herman', t: 'Bouw een varkensstal', z: 'Geert en Bart maken al ruzie over wie eerst mag. Zet snel een stal neer.', tel: n('zet:stal'), doel: 1, loon: 90 },
  { id: 'big-geert', w: 'geert', t: 'Koop een big bij Geert', z: 'Ik heb de beste biggen van de Peel. Vraag maar na. Niet bij Bart.', tel: n('big:geert'), doel: 1, loon: 60 },
  { id: 'varken-bart', w: 'bart', t: 'Verkoop een varken aan Bart', z: 'Verkoop hem aan mij. Niet voor het geld, puur om Geert te pesten.', tel: n('varken:bart'), doel: 1, loon: 80 },
  { id: 'container', w: 'topslag', t: 'Zet een opslagcontainer neer', z: 'Je schuur puilt uit. Er zat net een kip in je dakpannen.', tel: n('zet:container'), doel: 1, loon: 90 },
  { id: 'bieten', w: 'william', t: 'Oogst 12 bieten', z: 'Die bieten worden niet vanzelf gerooid!', tel: n('oogst:biet'), doel: 12, loon: 150 },
  { id: 'tent', w: 'herman', t: 'Bouw de feesttent', z: 'Een tent! Want binnen heb je minder dorst dan buiten. Of andersom.', tel: n('zet:tent'), doel: 1, loon: 120 },
  { id: 'feest', w: 'geert', t: 'Geef een dorpsfeest', z: 'Jij de piepers, wij het vlees. Vertel het de varkens niet. Tik op de tent.', tel: n('feest'), doel: 1, loon: 200 },
  { id: 'friettent', w: 'hennie', t: 'Zet de friettent van Hennie neer', z: 'Een dorp zonder friet is gewoon een weiland met huizen.', tel: n('zet:friettent'), doel: 1, loon: 200 },
  { id: 'bewoners-10', w: 'herman', t: 'Kom op 10 inwoners', z: 'Meer mensen, meer dorst. Bouwen maar.', tel: (S, I) => I.bewoners, doel: 10, loon: 250 },
  { id: 'cafe', w: 'joep', t: 'Open het dorpscafé', z: 'Ik heb nog een tap staan. Vraag niet hoe ik eraan kom.', tel: n('zet:cafe'), doel: 1, loon: 300 },
  { id: 'speeltuin', w: 'tieneke', t: 'Bouw een speeltuin', z: 'Al die kinderen hangen nu in mijn heg. Doe er iets aan!', tel: n('zet:speeltuin'), doel: 1, loon: 200 },
  { id: 'sfeer', w: 'zwaan', t: 'Haal 70 sfeer', z: 'Bomen, lantaarns, bankjes. Alles om die varkenslucht te vergeten.', tel: (S, I) => Math.floor(I.sfeer), doel: 70, loon: 300 },
  { id: 'voetbal', w: 'gijs', t: 'Leg een voetbalveld aan', z: 'We hebben elf man, twee varkens en geen talent. Het wordt ons jaar.', tel: n('zet:voetbal'), doel: 1, loon: 300 },
  { id: 'kerk', w: 'roy', t: 'Bouw de dorpskerk', z: 'Het grootste werk van mijn leven. Als Herman maar van de toren afblijft.', tel: n('zet:kerk'), doel: 1, loon: 600 },
  { id: 'bewoners-24', w: 'herman', t: 'Kom op 24 inwoners', z: 'Nog een paar en we kunnen een polonaise met een bocht.', tel: (S, I) => I.bewoners, doel: 24, loon: 1000 },
];
// Volgorde van de opdrachten in versie 1. Nooit aanpassen: zo weet het spel waar oude dorpen gebleven waren.
const TAAK_V1 = ['akkers', 'poot', 'oogst-aard', 'verkoop-aard', 'hout-pan', 'huisje', 'put', 'tuin', 'zitten', 'gezellig', 'bestrating', 'specie-lijm', 'steenhuis', 'bewoners-4', 'stal', 'big-geert', 'varken-bart', 'container', 'bieten', 'tent', 'feest', 'friettent', 'bewoners-10', 'cafe', 'speeltuin', 'sfeer', 'voetbal', 'kerk', 'bewoners-24'];
const PRAAT = ['Houdoe!', 'Wie heeft er hier gebakken?', 'Ik ruik varkens. O nee, dat ben ik.', 'Zin in friet.', 'Niet tegen Tieneke zeggen.', 'Is het al vrijdag?', 'Mijn sok is nat.', 'Is het café al open?', 'WAT? IK HOOR NIKS, STRAALJAGER!', 'Wie heeft mijn kruiwagen?', 'Ik doe alsof ik werk.', 'Dat huis staat scheef.', 'Ge moet niks, ge mag alles.', 'Vroeger was hier alles bieten.', 'Ik ben de weg kwijt. Er is er maar één.'];
const VARKENS = ['Karbonaadje', 'Spekkie', 'Knorretje Turbo', 'Sjonnie Speklap'];
// Handeltjes van Joep: tekst en wat je krijgt
const JOEP = [['Een doos dakpannen. Er zit nog een stuk dak aan.', { pan: 5 }], ['Een kruiwagen hout. Het hek van de buren is ook weg. Toeval.', { hout: 6 }], ['Een schilderij! Van een aardappel. Een gek geeft er € 60 voor.', { eur: 60 }], ['Een zak bieten. William zoekt ze al de hele ochtend.', { biet: 8 }], ['Een doos zonder bodem. Joep noemt het open concept.', {}], ['Drie linkerlaarzen. Je verkoopt ze aan iemand met drie linkerbenen.', { eur: 35 }], ['Pallet bakstenen, gevallen van een vrachtwagen. Heel netjes gestapeld gevallen.', { steen: 6 }], ['Een vlijmscherpe grasmaaier zonder motor. Dat heet een geit.', { eur: 25 }]];
// Gebeurtenissen: w = wie, t = titel, z = verhaal, k = keuzes [knop, afloop, gevolg]
const EVENT = {
  bietrooi: { w: 'william', t: 'William staat te roepen', z: 'Om half zes ’s ochtends staat William onder je raam: “Die bieten worden niet vanzelf gerooid!”', k: [['Meehelpen', 'Na vier uur rooien kun je niet meer rechtop. William geeft je 10 bieten en een schouderklop die je morgen nog voelt.', { biet: 10 }], ['Raam dicht', 'William gaat verder via de brievenbus. Je koopt de rust af.', { eur: -8 }]] },
  dorst: { w: 'herman', t: 'Hebben jullie ook dorst?', z: 'Herman staat voor je neus. Er is geen “jullie”, je bent alleen. De vraag blijft staan.', k: [['Zeker wel!', 'Het werd gezellig. Niemand weet meer hoe, maar er ligt ineens hout in je tuin.', { eur: -6, hout: 8 }], ['Nee, dank je', '“Mooi, dan neem ik die van jou.” Herman vindt je een topvent en betaalt voor je offer.', { eur: 20 }]] },
  dorst2: { w: 'herman', t: 'De waterpas is zoek', z: 'Herman kan de waterpas niet vinden en wil een glas bier gebruiken. “Als het vlak staat, staat het vlak.”', k: [['Slim!', 'Het werkt! Alleen moest het glas elke tien minuten opnieuw gevuld worden.', { eur: -10, steen: 6 }], ['Waterpas zoeken', 'Die lag in de koelkast. Naast nog € 25.', { eur: 25 }]] },
  varkenlos: { w: 'geert', t: 'Varken op de vlucht', z: 'Er rent een varken door je tuin. Geert roept dat het van Bart is. Bart roept dat het van Geert is.', k: [['Vangen', 'Je ligt drie keer in de modder, het varken nul keer. Je krijgt € 40, en een nieuwe bijnaam.', { eur: 40 }], ['Uitlachen', 'Het varken lacht terug. En eet je bloembak leeg.', { eur: -5 }]] },
  barbecue: { w: 'bart', t: 'Wie bakt het beste?', z: 'Bart en Geert houden een barbecuewedstrijd. Jij bent de jury. Dit loopt nooit goed af.', k: [['Bart wint', 'Bart juicht. Geert praat drie dagen niet met je. Heerlijk rustig.', { vlees: 4 }], ['Geert wint', 'Geert laat een beker graveren. Bart vraagt om de VAR.', { vlees: 4 }]] },
  lijm: { w: 'roy', t: 'Roy zit vast', z: 'Roy heeft per ongeluk een hand aan je voordeur gelijmd. De koffie smaakt nog prima, zegt Roy.', k: [['Deur eruit', 'Roy loopt nu rond met een deur. Handig: er is altijd iemand thuis.', { lijm: 4 }], ['Harde ruk', 'AU! De deur is heel. Roy geeft je € 25 zwijggeld.', { eur: 25 }]] },
  put: { w: 'walter', t: 'Walter vindt iets', z: 'Bij het graven stuit Walter op een oude kist.', k: [['Openmaken', 'Er zit een nog diepere put in. Walter is ontroerd. Onderin ligt € 45.', { eur: 45 }], ['Laten zitten', 'Verstandig. Walter gooit er wat specie op en je mag de rest hebben.', { specie: 5 }]] },
  kabouter: { w: 'zwaan', t: 'Kabouterinvasie', z: 'De Zwaan bestelde 4 tuinkabouters. Er zijn er 400 geleverd. Ze kijken allemaal naar jouw huis.', k: [['Neem er 50', 'Je verkoopt ze door als “beveiligers”.', { eur: 45 }], ['Gordijnen dicht', 'De volgende ochtend staan ze dichterbij. Eentje heeft geld achtergelaten.', { eur: 15 }]] },
  container: { w: 'topslag', t: 'Er klopt iets in container 7', z: 'Topslag vraagt of jij even wilt kijken. Topslag zelf staat vast heel ver weg.', k: [['Openen', 'Het is Joep, die een dutje deed. Als dank krijg je de stapel hout waar Joep op lag.', { hout: 8 }], ['Terugkloppen', 'Er wordt teruggeklopt. In de maat. Je vraagt entree en verdient € 30.', { eur: 30 }]] },
  bank: { w: 'frenk', t: 'Zittest', z: 'Frenk zoekt iemand die acht uur lang een bank wil testen. Zonder op te staan.', k: [['Mijn droombaan', 'Je bent in slaap gevallen en kreeg overuren betaald.', { eur: 50 }], ['Ik moet werken', 'Frenk begrijpt het woord niet, maar geeft je uit medelijden € 10.', { eur: 10 }]] },
  straat: { w: 'wassenberg', t: 'Streepje scheef', z: 'Wassenberg ziet één klinker die twee millimeter scheef ligt. In het buurdorp. Vanaf hier.', k: [['Mee gaan kijken', 'Het was drie millimeter. Er is gehuild. Je krijgt € 30 voor de steun.', { eur: 30 }], ['Klinkers? A, E, I, O, U', 'Niemand lacht. Behalve Tieneke, en die telt voor twee. Je krijgt € 15.', { eur: 15 }]] },
  bestelling: { w: 'grobouw', t: 'Nulletje te veel', z: 'Je bestelde 1 plank. Grobouw rijdt voor met 100. “Dat stond op het briefje.”', k: [['Briefje opeten', 'Geen bewijs, geen rekening. Je mag er 8 houden.', { hout: 8 }], ['Eerlijk zijn', 'Eerlijkheid duurt het langst, vooral het terugladen. Je krijgt dakpannen als dank.', { pan: 6 }]] },
  joepauto: { w: 'joep', t: 'Joep heeft een aanbieding', z: 'Een trekker, zo goed als nieuw. Hij heeft alleen geen motor, wielen of stuur.', k: [['Kopen voor € 10', 'Het is een stoel. Frenk koopt hem van je voor € 45.', { eur: 35 }], ['Dat is een stoel, Joep', '“Scherp!” Joep geeft je € 15 om het niet verder te vertellen.', { eur: 15 }]] },
  joepwc: { w: 'joep', t: 'De wc van Joep', z: 'Joep heeft een wc-pot in je voortuin gezet. “Even tijdelijk.” Dat was gisteren.', k: [['Bloemen erin', 'De Zwaan noemt het kunst en koopt hem voor € 40.', { eur: 40 }], ['Gebruiken', 'De bus reed net langs. De hele bus klapte. Iemand gooide € 20.', { eur: 20 }]] },
  roddel: { w: 'tieneke', t: 'Tieneke weet iets', z: '“Ik mag het niet zeggen,” zegt Tieneke, en gaat er eens goed voor zitten.', k: [['Vertel!', 'Drie uur later weet je alles over iedereen, ook over jezelf. Er zat een gouden tip bij.', { eur: 35 }], ['Ik hoef het niet te weten', 'Tieneke wordt bleek. Dit is nog nooit gebeurd. Je krijgt € 20 om toch te luisteren.', { eur: 20 }]] },
  heg: { w: 'tieneke', t: 'Ritselen in de heg', z: 'Je heg beweegt. Je heg heeft een bril op. Je heg zegt: “Doe maar alsof ik er niet ben.”', k: [['Koffie brengen', 'Tieneke geeft vanuit de heg het complete dorpsnieuws en een zak piepers.', { aard: 10 }], ['Heg water geven', 'Pssssst. Tieneke is nat maar onder de indruk.', { eur: 25 }]] },
  mayo: { w: 'hennie', t: 'Alarm in de friettent', z: 'De mayonaise is op. Er staan 30 man in de rij. Hennie kijkt je aan alsof jij een kip bent.', k: [['Zelf kloppen', 'Je arm is nu twee keer zo dik als de andere. Hennie betaalt € 45.', { eur: 45 }], ['Appelmoes!', 'Er viel een ijzige stilte. Daarna bestelde iedereen er nog een.', { eur: 30 }]] },
  patat: { w: 'hennie', t: 'Iemand zei “patat”', z: 'Een toerist bestelde “patat”. Hennie heeft de luiken dichtgegooid en ademt in een frietzak.', k: [['Toerist wegbrengen', 'Tot over de Maas. Hennie is je eeuwig dankbaar.', { eur: 40 }], ['“Frieten” uitleggen', 'De toerist slaagt voor het examen en geeft een flinke fooi.', { eur: 30 }]] },
  gijstip: { w: 'gijs', t: 'Een gouden tip', z: 'Gijs fluistert: “Zet alles op varken nummer 5.” Er lopen er maar vier.', k: [['Toch doen', 'Nummer 5 bleek een hond. Hij won met drie lengtes voorsprong.', { eur: 60 }], ['Hoofd schudden', 'Gijs knikt. “Dat zei nummer 5 ook al.” Je vindt € 10 in je zak.', { eur: 10 }]] },
  volkel: { w: 'gijs', t: 'Lage vlieger', z: 'Een straaljager vloog zo laag dat Gijs nu een scheiding in het haar heeft.', k: [['Zwaaien', 'De piloot zwaait terug en laat per ongeluk € 40 vallen.', { eur: 40 }], ['Klacht indienen', 'Niemand kon je verstaan. Er vloog net iets over. Je krijgt € 15 voor de moeite.', { eur: 15 }]] },
};
