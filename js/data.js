// Verhoog dit getal bij elke update, en ook de ?v= in index.html. Lees eerst CLAUDE.md.
const VERSIE = 12;
// Andere sleutel voor een gebouw of meubel? Zet hier 'oud': 'nieuw'.
const HERNOEMD = {};
// Alle spelgegevens: mensen, spullen, opdrachten. Teksten en prijzen pas je hier aan.
// kijk: hoe iemand eruitziet (h=huid, k=haarkleur, s=haarstijl 0-3, pet, baard, bril, shirt)
const MENSEN = {
  william: { naam: 'William Tielemans', kort: 'William', wat: 'Bieten en aardappelen', vanaf: 0, kleur: '#c98a2b', roept: 1,
    kijk: { h: '#f0c29b', k: '#7a4a24', s: 1, shirt: '#c98a2b', pet: '#3f6b3a' },
    zegt: ['Die bieten worden niet vanzelf gerooid!', 'Ik heb al een halve hectare gedaan voordat jij je sokken aanhad.', 'Bieten praten niet terug. Daarom kan ik er zo goed mee.', 'Vakantie? Dat is voor mensen zonder bieten.', 'Kijk nou, wat een knoeperd. En die biet mag er ook wezen.'] },
  grobouw: { naam: 'Grobouw', kort: 'Grobouw', wat: 'Alle bouwmaterialen', vanaf: 4, kleur: '#2f6fae',
    kijk: { h: '#e8b48c', k: '#2d2420', s: 0, shirt: '#2f6fae', pet: '#f4c430' },
    zegt: ['Meet twee keer, zaag één keer, kom drie keer terug.', 'Hout genoeg. Alleen niet voor je kop, hoop ik.', "Je zegt 'een paar plankjes' en dan sta je hier met een aanhanger.", 'Wij hebben alles. Behalve wat je vergeten bent op te schrijven.', 'Dakpannen? Die vliegen hier de deur uit. Vooral met windkracht 9.'] },
  herman: { naam: 'Herman Straatman', kort: 'Herman', wat: 'Bouwt je huizen', vanaf: 4, kleur: '#b8402a', roept: 1,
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
  hennie: { naam: 'Hennie van de friettent', kort: 'Hennie', wat: 'Friet en snacks, en koopt je piepers', vanaf: 6, kleur: '#e0a100',
    kijk: { h: '#f2c7a4', k: '#8d8d8d', s: 1, shirt: '#fff6e6', pet: '#d63a2f' },
    zegt: ['Friet. Geen patat. Anders kun je gaan.', 'Met? Natuurlijk met. Wat is dat voor vraag.', 'Een kleine friet bestaat hier niet.', 'Salade? Er ligt een augurk op, dat telt.', 'Het vet is vers. Nou ja, van dit jaar.'] },
  gijs: { naam: 'Gijs Bruisten', kort: 'Gijs', wat: 'Organiseert de varkensrace', vanaf: 8, kleur: '#3b5fc0',
    kijk: { h: '#e8b48c', k: '#d9a441', s: 1, shirt: '#3b5fc0' },
    zegt: ['Ik heb een gouden tip. Van een varken.', 'Karbonaadje is in vorm. Letterlijk.', 'De baan is droog, de varkens niet.', 'Verliezen bestaat niet. Je geeft het geld alleen aan mij.', 'Vorige keer won er een schaap. Niemand die het zag.'] },
  ton: { naam: 'Ton van Buel', kort: 'Ton', wat: 'Coop, voor al je boodschappen', vanaf: 29, kleur: '#e8641b', roept: 1,
    kijk: { h: '#f2c7a4', k: '#6b4a30', s: 1, shirt: '#e8641b', bril: 1 },
    zegt: ['#hendig', 'Twee halen, drie betalen. O wacht, andersom. #hendig', 'De kar met het piepende wiel? Die is speciaal voor jou.', 'Een zak om je boodschappen in te doen, met boodschappen erin. #hendig', 'Bonnetje mee? Dan weet je thuis nog waar je geld is.'] },
  marijn: { naam: 'Marijn van de Akker', kort: 'Marijn', wat: 'Auto Service De Peel', vanaf: 31, kleur: '#2b4c7e',
    kijk: { h: '#efbf98', k: '#3a2a1c', s: 2, shirt: '#2b4c7e', pet: '#2b2f36' },
    zegt: ['Dat geluidje hoort zo. Dat andere geluidje niet.', 'Hij is weer als nieuw. Er lagen alleen nog vier boutjes.', 'Zet de radio harder, dan hoor je de motor niet meer.', 'Ik kijk er even naar. Dat kost niks. Eraan zitten wel.', 'APK? Dat staat voor Alles Piept en Kraakt.'] },
  knoeris: { naam: 'De Knoeris Hoeve', kort: 'Knoeris', wat: 'Vlees, en veel ook', vanaf: 33, kleur: '#a3322b', roept: 1,
    kijk: { h: '#f0b896', k: '#8a4a24', s: 1, shirt: '#fff6e6', pet: '#ffffff', baard: 1 },
    zegt: ['Gij het honger! Gij kunt wel 10 stukken vlees op!', 'Een ons? Zo klein kan ik niet snijden.', 'Mag het een kilootje meer zijn? Te laat, het ligt er al op.', 'Groente is wat mijn eten eet.', 'Tien stukken is het voorgerecht.'] },
  poetje: { naam: 'Poetje', kort: 'Poetje', wat: 'Stookt graag een fikkie', vanaf: 35, kleur: '#d9541e',
    kijk: { h: '#eab48f', k: '#c9742c', s: 3, shirt: '#d9541e' },
    zegt: ['Fikkie stoken?', 'Koud is het pas als het hout op is.', 'Ik heb marshmallows. En hout. Veel hout.', 'Een kampvuur is gewoon televisie met warmte.', 'Ruik je dat? Gezelligheid.'] },
  joost: { naam: 'Joost Bens', kort: 'Joost', wat: 'Kantine van RKSV Odiliapeel', vanaf: 27, kleur: '#1f8a4c', roept: 1,
    kijk: { h: '#efc09a', k: '#17130f', s: 1, shirt: '#1f8a4c' },
    zegt: ['Eentje kan nog wel!', 'Ik drink alleen op dagen met een g. En op de andere dagen.', 'De derde helft win ik altijd.', 'Wissel! Dit glas is leeg.', 'Ik proef even voor of het goed is. Al sinds elf uur.'] },
  frans: { naam: 'Frans Geenen', kort: 'Frans', wat: 'Kunstenaar, soms kwijt', vanaf: 23, kleur: '#b0428f', roept: 1,
    kijk: { h: '#efc4a0', k: '#a9adb0', s: 2, shirt: '#e0459b', bont: ['#ffc93c', '#2f9fb8', '#6fb552'], baard: 1 },
    zegt: ['Dat is geen vlek. Dat is kunst!', 'Waar is mijn kwast? O. Achter mijn oor. Welk oor?', 'Het is af. Of het moet nog beginnen.', 'Ik zoek mijn bril al sinds het voorjaar.', 'Niet aankomen, het droogt! Al vier jaar.'] },
  kroef: { naam: 'De Kroef', kort: 'De Kroef', wat: 'Aardappelfabriek, half het dorp werkt er', vanaf: 23, kleur: '#d8232a',
    kijk: { h: '#eab48e', k: '#5a3a22', s: 1, shirt: '#fffaf0', pet: '#d8232a' },
    zegt: ['Een pieper gaat er bij ons vies in en komt er netjes uit. Dat lukt niet met iedereen.', 'Vroege dienst begint om zes uur. De koffie ook.', 'Half het dorp werkt hier. De andere helft heeft hier gewerkt.', 'William denkt dat aardappelen van het land komen. Wij weten: die komen van de band.', 'We schillen sneller dan Tieneke praat. Bijna dan.'] },
  bartjans: { naam: 'Bart Jans', kort: 'Bart Jans', wat: 'Balletje-balletje, met praatjes', vanaf: 37, kleur: '#5b3f8c',
    kijk: { h: '#f0c29b', k: '#2d2420', s: 2, shirt: '#5b3f8c' },
    zegt: ['Voor jou een speciaal prijsje. Speciaal hoog.', 'Kijk goed naar het balletje. Nee, het ándere balletje.', 'Ik ben iedereen te slim af. Behalve mezelf, dat gaat vaak mis.', 'Gisteren heb ik mijn eigen fiets gekocht. Goeie deal!', 'Dit is de laatste. Daar in die doos liggen er nog veertig.'] },
};
// Voorraad: v = inkoopprijs, door = leverancier, verkoop = opbrengst bij William
const MAT = {
  aard: { naam: 'Aardappelen', verkoop: 3, waarde: 3 }, biet: { naam: 'Bieten', verkoop: 6, waarde: 6 },
  hout: { naam: 'Hout', v: 6, waarde: 6, door: ['grobouw'] }, steen: { naam: 'Bakstenen', v: 8, waarde: 8, door: ['grobouw'] },
  pan: { naam: 'Dakpannen', v: 7, waarde: 7, door: ['grobouw'] }, specie: { naam: 'Metselspecie', v: 6, waarde: 6, door: ['roy'] },
  lijm: { naam: 'Lijm', v: 9, waarde: 9, door: ['roy'] }, vlees: { naam: 'Varkensvlees', v: 14, waarde: 14, door: ['geert', 'bart', 'knoeris'] },
  boods: { naam: 'Boodschappen', v: 12, waarde: 12, door: ['ton'] },
};
const GEWAS = { aard: { zaad: 2, oogst: 3, tijd: 36 }, biet: { zaad: 5, oogst: 4, tijd: 90 } }; // met water 2x zo snel
const BIG = { prijs: 30, voer: 2, tijd: 60, basis: 78 };
// De Kroef: per niveau zoveel banen en aardappelen per keer. prijs gaat per niveau € 1 omhoog.
const KROEF = { banen: 20, loon: 3, lading: 100, prijs: 9, tijd: 120 };
// De snackkaart van Hennie. Per portie; de friettent bakt per niveau een portie extra tegelijk. De snack van de dag betaalt dubbel.
const SNACK = {
  frikandel: { naam: 'Frikandellen', z: 'Vraag niet wat erin zit. Hennie weet het ook niet.', nodig: { vlees: 4 }, geld: 85 },
  kroket: { naam: 'Kroketten', z: 'Van binnen 400 graden. Altijd.', nodig: { vlees: 3, aard: 6 }, geld: 125 },
  bitterbal: { naam: 'Bitterballen', z: 'Een kroket die bang is geworden.', nodig: { vlees: 5, aard: 4 }, geld: 145 },
  kaas: { naam: 'Kaassoufflés', z: 'Voor de helft lucht. Je betaalt de hele.', nodig: { boods: 4 }, geld: 80, t: 30 },
  kapsalon: { naam: 'Kapsalon', z: 'Geen haar erin. Meestal.', nodig: { aard: 10, vlees: 5, boods: 3 }, geld: 270, t: 30 },
};
const BAKTIJD = 60;
// Plaatsbare dingen. m: 'buiten' of 'binnen', w/d in tegels, h hoogte, t = vanaf opdracht
const DING = {
  akker: { naam: 'Akker', door: 'william', m: 'buiten', w: 1, d: 1, h: .4, kost: { eur: 5 }, reeks: 1, uit: 'Hier poot je aardappelen of bieten.' },
  huisje: { groei: 1, etage: '#c98f55', naam: 'Houten huisje', door: 'herman', m: 'buiten', w: 2, d: 2, h: 1.9, kost: { eur: 60, hout: 8, pan: 4 }, wonen: 2, huur: 20, uit: 'Het eerste is van jou. Elk volgend huisje geeft plek aan 2 bewoners.' },
  steenhuis: { groei: 1, etage: '#b5573c', naam: 'Stenen huis', door: 'herman', t: 12, m: 'buiten', w: 2, d: 2, h: 2.3, kost: { eur: 150, steen: 12, specie: 5, pan: 6, lijm: 2 }, wonen: 3, huur: 36, uit: 'Plek voor 3 bewoners.' },
  boerderij: { groei: 1, etage: '#a9503a', naam: 'Langgevelboerderij', door: 'herman', t: 19, m: 'buiten', w: 4, d: 2, h: 2.2, kost: { eur: 500, hout: 12, steen: 20, specie: 10, pan: 12, lijm: 4 }, wonen: 5, huur: 70, uit: 'Echt Brabants. Plek voor 5 bewoners.' },
  stal: { groei: 1, naam: 'Varkensstal', door: 'herman', t: 14, m: 'buiten', w: 3, d: 2, h: 1.4, kost: { eur: 90, hout: 10, steen: 4 }, uit: 'Ruimte voor 4 varkens.' },
  tent: { naam: 'Feesttent', door: 'herman', t: 19, m: 'buiten', w: 3, d: 2, h: 1.6, kost: { eur: 300, hout: 10, lijm: 2 }, sfeer: 5, uit: 'Geef een dorpsfeest met friet en vlees.' },
  winkel: { groei: 1, etage: '#e9d9b8', naam: 'Dorpswinkel', door: 'herman', t: 21, m: 'buiten', w: 2, d: 2, h: 1.8, kost: { eur: 600, steen: 15, specie: 6, pan: 6 }, huur: 60, sfeer: 5, uit: 'Levert vaste inkomsten op.' },
  cafe: { groei: 1, etage: '#7d3b2c', naam: 'Dorpscafé', door: 'herman', t: 23, m: 'buiten', w: 3, d: 2, h: 2.1, kost: { eur: 900, steen: 20, hout: 10, specie: 8, pan: 10 }, huur: 90, sfeer: 10, uit: 'Waar het dorp bij elkaar komt.' },
  speeltuin: { naam: 'Speeltuin', door: 'herman', t: 23, m: 'buiten', w: 2, d: 2, h: 1.2, kost: { eur: 250, hout: 10, lijm: 3 }, sfeer: 15, uit: 'Goed voor de sfeer.' },
  voetbal: { naam: 'RKSV Odiliapeel', door: 'herman', t: 26, m: 'buiten', w: 4, d: 3, h: .8, kost: { eur: 700, hout: 12 }, sfeer: 25, uit: 'Groen en wit. En na vijf minuten vooral bruin.' },
  kroef: { groei: 1, naam: 'De Kroef', door: 'herman', t: 23, m: 'buiten', w: 4, d: 3, h: 2.2, kost: { eur: 2500, steen: 35, hout: 10, specie: 12, lijm: 4 }, huur: 60, sfeer: 10, uit: 'De aardappelfabriek. Hoe meer inwoners, hoe meer handen aan de band.' },
  kantine: { groei: 1, etage: '#f4f4ee', naam: 'Kantine van de RKSV', door: 'joost', m: 'buiten', w: 3, d: 2, h: 1.7, kost: { eur: 4000, steen: 20, hout: 15, specie: 8 }, huur: 90, sfeer: 12, uit: 'Hier wordt elke wedstrijd alsnog gewonnen.' },
  atelier: { groei: 1, etage: '#e9d9f0', naam: 'Atelier van Frans', door: 'frans', m: 'buiten', w: 2, d: 2, h: 1.9, kost: { eur: 1500, hout: 12, steen: 10 }, huur: 45, sfeer: 14, uit: 'De deur zit er ondersteboven in. Expres, zegt Frans.' },
  kunst: { win: 'Laat Frans eerst iets maken', naam: 'Kunstwerk van Frans', door: 'frans', m: 'binnen', w: 1, d: 1, h: 1.5, vast: 1, kost: { eur: 0 }, gez: 6, uit: '' },
  grootschaap: { win: 'Te ruil op schapendag', naam: 'Het Grote Schaap', door: 'tieneke', m: 'buiten', w: 2, d: 2, h: 2.3, vast: 1, kost: { eur: 0 }, sfeer: 30, uit: 'Kijkt het hele dorp aan. Ook ’s nachts.' },
  schapenkleed: { win: 'Te ruil op schapendag', naam: 'Schapenkleed', door: 'zwaan', m: 'binnen', w: 2, d: 1, h: .15, plat: 1, kost: { eur: 0 }, gez: 9, uit: 'Zacht. Zegt af en toe nog bèh.' },
  kerk: { naam: 'Dorpskerk', door: 'herman', t: 27, m: 'buiten', w: 2, d: 4, h: 4.6, kost: { eur: 2000, steen: 40, specie: 20, pan: 20, hout: 15, lijm: 8 }, sfeer: 50, uit: 'Het hart van het dorp.' },
  friettent: { groei: 1, naam: 'Friettent van Hennie', door: 'hennie', m: 'buiten', w: 2, d: 1, h: 2, kost: { eur: 200, hout: 8 }, huur: 40, sfeer: 6, uit: 'Hennie betaalt daarna € 7 per aardappel.' },
  put: { naam: 'Waterput', door: 'walter', m: 'buiten', w: 1, d: 1, h: 1.1, kost: { eur: 90 }, uit: 'Water voor 4 huizen. Je gewassen groeien twee keer zo snel.' },
  container: { groei: 1, naam: 'Opslagcontainer', door: 'topslag', m: 'buiten', w: 2, d: 1, h: 1, kost: { eur: 120 }, opslag: 50, uit: '50 extra plekken voor je spullen.' },
  coop: { groei: 1, etage: '#f3ede0', naam: 'Coop van Ton', door: 'herman', t: 29, m: 'buiten', w: 3, d: 2, h: 1.7, kost: { eur: 6000, steen: 25, hout: 10, specie: 10 }, huur: 110, sfeer: 8, uit: '#hendig, een supermarkt om de hoek.' },
  garage: { groei: 1, etage: '#dfe5ea', naam: 'Auto Service De Peel', door: 'herman', t: 31, m: 'buiten', w: 3, d: 2, h: 1.7, kost: { eur: 9000, steen: 25, hout: 5, specie: 10, lijm: 5 }, huur: 130, sfeer: 5, uit: 'Marijn kan daarna je verbouwingen opvoeren.' },
  knoeris: { groei: 1, etage: '#8f5a3c', naam: 'De Knoeris Hoeve', door: 'knoeris', m: 'buiten', w: 3, d: 2, h: 2.2, kost: { eur: 14000, hout: 25, steen: 15, pan: 15 }, huur: 170, sfeer: 8, uit: 'Vlees per kruiwagen.' },
  kraam: { groei: 1, naam: 'Kraam van Bart Jans', door: 'bartjans', m: 'buiten', w: 2, d: 1, h: 1.4, kost: { eur: 11000, hout: 20 }, huur: 120, sfeer: 5, uit: 'Alles moet weg. Bart het eerst.' },
  vuurkorf: { naam: 'Vuurkorf', door: 'poetje', m: 'buiten', w: 1, d: 1, h: .8, kost: { eur: 400, hout: 5 }, sfeer: 5, uit: 'Warm, gezellig en onder toezicht.' },
  brandweer: { naam: 'Brandweerkazerne', door: 'poetje', t: 42, m: 'buiten', w: 3, d: 2, h: 2.4, kost: { eur: 25000, steen: 35, specie: 15, pan: 10 }, sfeer: 25, uit: 'Op aanraden van iedereen die Poetje kent.' },
  camping: { groei: 1, naam: 'Camping De Natte Sok', door: 'tieneke', t: 43, m: 'buiten', w: 3, d: 3, h: 1, kost: { eur: 45000, hout: 30, boods: 15 }, huur: 220, sfeer: 15, uit: 'Tieneke houdt vanaf hier alles in de gaten.' },
  kermis: { groei: 1, naam: 'Peelse kermis', door: 'gijs', t: 47, m: 'buiten', w: 4, d: 3, h: 3.4, kost: { eur: 110000, hout: 40, lijm: 15, boods: 20 }, huur: 340, sfeer: 40, uit: 'Met reuzenrad en suikerspinnen.' },
  brouwerij: { groei: 1, naam: 'Brouwerij De Dorst', door: 'herman', t: 50, m: 'buiten', w: 3, d: 2, h: 2.6, kost: { eur: 200000, steen: 40, specie: 20, hout: 20, pan: 15 }, huur: 460, sfeer: 20, uit: 'Hebben jullie ook dorst? Nu is het een bedrijf.' },
  vliegveld: { groei: 1, naam: 'Vliegveldje', door: 'wassenberg', t: 54, m: 'buiten', w: 5, d: 3, h: 1.6, kost: { eur: 400000, steen: 50, specie: 25, hout: 20 }, huur: 600, sfeer: 30, uit: 'In Volkel zijn ze er nog stil van.' },
  goudbiet: { naam: 'De Gouden Biet', door: 'william', t: 58, m: 'buiten', w: 2, d: 2, h: 3.2, kost: { eur: 800000, steen: 50, specie: 25, lijm: 15, biet: 20 }, sfeer: 120, vast: 1, uit: 'Niet vanzelf gerooid.' },
  fontein: { naam: 'Fontein', door: 'walter', t: 41, m: 'buiten', w: 2, d: 2, h: 1.3, kost: { eur: 6000, steen: 15, specie: 8 }, sfeer: 25, vast: 1, uit: 'Een put met verbeelding.' },
  // Alleen te winnen (win): samen gebouwd of verdiend in de weekstrijd
  reuzenbiet: { win: 'Bouw mee aan De Reuzenbiet', naam: 'De Reuzenbiet', door: 'william', m: 'buiten', w: 3, d: 3, h: 4.2, vast: 1, kost: { eur: 0 }, sfeer: 40, uit: 'Samen gerooid. Niet vanzelf.' },
  frietpan: { win: 'Bouw mee aan de grootste frietpan', naam: 'Grootste frietpan', door: 'hennie', m: 'buiten', w: 3, d: 3, h: 2.6, vast: 1, kost: { eur: 0 }, sfeer: 45, uit: 'Zwemmen op eigen risico.' },
  station: { win: 'Bouw mee aan Station Odiliapeel', naam: 'Station Odiliapeel', door: 'grobouw', m: 'buiten', w: 4, d: 3, h: 2.6, vast: 1, kost: { eur: 0 }, sfeer: 50, uit: 'De trein heeft een beetje vertraging. Sinds 1873.' },
  bekergoud: { win: 'Word eerste in de weekstrijd', naam: 'Gouden beker', door: 'gijs', m: 'buiten', w: 1, d: 1, h: 1.3, vast: 1, kost: { eur: 0 }, sfeer: 15, uit: 'Voor de allerbeste. Van deze week.' },
  bekerzilver: { win: 'Word tweede in de weekstrijd', naam: 'Zilveren beker', door: 'gijs', m: 'buiten', w: 1, d: 1, h: 1.3, vast: 1, kost: { eur: 0 }, sfeer: 10, uit: 'Bijna!' },
  bekerbrons: { win: 'Word derde in de weekstrijd', naam: 'Bronzen beker', door: 'gijs', m: 'buiten', w: 1, d: 1, h: 1.3, vast: 1, kost: { eur: 0 }, sfeer: 7, uit: 'Ook een beker. Echt waar.' },
  kabouter: { naam: 'Tuinkabouter', door: 'zwaan', t: 29, m: 'buiten', w: 1, d: 1, h: .8, kost: { eur: 250 }, sfeer: 5, reeks: 1, uit: 'Kijkt altijd jouw kant op.' },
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
  bar: { naam: 'Bar met tap', door: 'herman', t: 30, m: 'binnen', w: 2, d: 1, h: 1.1, kost: { eur: 2500, hout: 10 }, gez: 14, uit: 'Voor als er iemand dorst heeft.' },
  jacuzzi: { naam: 'Jacuzzi', door: 'walter', t: 33, m: 'binnen', water: 1, w: 2, d: 2, h: .7, kost: { eur: 6000 }, gez: 22, uit: 'Een put, maar dan met bubbels.' },
  haard: { naam: 'Gemetselde haard', door: 'roy', m: 'binnen', w: 2, d: 1, h: 2, kost: { eur: 80, steen: 6, specie: 3, lijm: 1 }, gez: 12, uit: '' },
};
const KAMER = [6, 8, 10, 12];
const VERBOUW = [null, { eur: 250, steen: 10, specie: 4 }, { eur: 700, steen: 20, specie: 10, lijm: 4 }, { eur: 18000, steen: 40, specie: 20, lijm: 10 }];
// Verbeteren: factor op de inkomsten, prijs (in minuten huur), bouwtijd in seconden en materiaal per stap
const GROEI = { huur: [1, 1.6, 2.4, 3.5, 5], prijs: [40, 120, 300, 700], vast: [800, 3000, 9000, 25000], tijd: [60, 600, 2700, 9000], mat: [.5, .8, 1.1, 1.4], ploegen: 2 };
const FASE = [ // naam, eerste opdracht, grootte van je grond
  ['Kavel', 0, 12], ['Erf', 6, 14], ['Boerderij', 10, 16], ['Straatje', 14, 18], ['Gehucht', 19, 20], ['Buurtschap', 23, 22], ['Kerkdorp', 26, 24], ['Compleet dorp', 29, 26],
  ['Dorpskern', 35, 28], ['Stadje', 42, 30], ['Trots van de Peel', 50, 32], ['Odiliapeel City', 59, 34],
];
// Grond bijkopen: elke stap 2 tegels erbij in beide richtingen. S.grond telt de stappen en gaat nooit omlaag.
const GROND = [15000, 120000, 600000];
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
  { id: 'voetbal', w: 'gijs', t: 'Leg het veld van RKSV Odiliapeel aan', z: 'We hebben elf man, twee varkens en geen talent. Het wordt ons jaar.', tel: n('zet:voetbal'), doel: 1, loon: 300 },
  { id: 'kerk', w: 'roy', t: 'Bouw de dorpskerk', z: 'Het grootste werk van mijn leven. Als Herman maar van de toren afblijft.', tel: n('zet:kerk'), doel: 1, loon: 600 },
  { id: 'bewoners-24', w: 'herman', t: 'Kom op 24 inwoners', z: 'Nog een paar en we kunnen een polonaise met een bocht.', tel: (S, I) => I.bewoners, doel: 24, loon: 1000 },
  // Hoofdstuk 2
  { id: 'coop', w: 'ton', t: 'Open de Coop van Ton', bij: 'herman', z: 'Een compleet dorp zonder supermarkt? Niet #hendig. Vraag Herman of die hem bouwt.', tel: n('zet:coop'), doel: 1, loon: 3000 },
  { id: 'boodschappen', w: 'ton', t: 'Haal 15 boodschappen', z: 'Vergeet je tasje niet. Je vergeet je tasje. Iedereen vergeet zijn tasje.', tel: n('koop:boods'), doel: 15, loon: 1500 },
  { id: 'garage', w: 'marijn', t: 'Bouw Auto Service De Peel', bij: 'herman', z: 'Al die auto’s hier rammelen. Laat Herman een garage bouwen, dan maak ik het erger.', tel: n('zet:garage'), doel: 1, loon: 4000 },
  { id: 'verbeter-3', w: 'herman', t: 'Verbeter 3 gebouwen', z: 'Een verdieping erop! Tik op een gebouw en kies Verbeteren. Ik neem drinken mee.', tel: n('groei'), doel: 3, loon: 4000 },
  { id: 'knoeris', w: 'knoeris', t: 'Bouw De Knoeris Hoeve', z: 'Gij het honger, ik zie het aan oe. Bouwen!', tel: n('zet:knoeris'), doel: 1, loon: 6000 },
  { id: 'vreten', w: 'knoeris', t: 'Eet 10 stukken vlees op', z: 'Gij kunt wel 10 stukken vlees op! Kom maar aan tafel.', tel: n('vreten'), doel: 1, loon: 3000 },
  { id: 'vuurkorf', w: 'poetje', t: 'Zet 2 vuurkorven neer', z: 'Fikkie stoken? In een korf, hè. Dat is de afspraak.', tel: n('zet:vuurkorf'), doel: 2, loon: 2500 },
  { id: 'fikkie', w: 'poetje', t: 'Stook 3 fikkies', z: 'As is goed voor het land. Zie je wel, ik ben eigenlijk een boer.', tel: n('fik'), doel: 3, loon: 5000 },
  { id: 'kraam', w: 'bartjans', t: 'Zet de kraam van Bart Jans neer', z: 'Een investering met alleen maar voordelen. De nadelen vertel ik later.', tel: n('zet:kraam'), doel: 1, loon: 6000 },
  { id: 'balletje', w: 'bartjans', t: 'Win 2 keer met balletje-balletje', z: 'Onmogelijk! Ik weet zelf niet eens waar het balletje ligt.', tel: n('balletjewin'), doel: 2, loon: 5000 },
  { id: 'friet-3', w: 'hennie', t: 'Friettent naar niveau 3', z: 'De rij staat tot in Volkel. Ik heb een grotere pan nodig.', tel: (S, I) => I.niv.friettent || 0, doel: 3, loon: 9000 },
  { id: 'stal-3', w: 'geert', t: 'Varkensstal naar niveau 3', z: 'Bart en ik moeten samen in één stal. Maak hem groot. Heel groot. Met een muur.', tel: (S, I) => I.niv.stal || 0, doel: 3, loon: 9000 },
  { id: 'fontein', w: 'walter', t: 'Bouw een fontein', z: 'Een put waar het water de verkeerde kant op gaat. Prachtig.', tel: n('zet:fontein'), doel: 1, loon: 8000 },
  { id: 'brandweer', w: 'poetje', t: 'Bouw de brandweerkazerne', z: 'Iedereen vindt dat ik deze moet vragen. Geen idee waarom.', tel: n('zet:brandweer'), doel: 1, loon: 14000 },
  { id: 'camping', w: 'tieneke', t: 'Open Camping De Natte Sok', z: 'Dunne tentdoeken. Je hoort er alles. Ik bedoel: wat gezellig!', tel: n('zet:camping'), doel: 1, loon: 16000 },
  { id: 'bewoners-45', w: 'grobouw', t: 'Kom op 45 inwoners', z: 'Tip: verbeter je huizen, dan passen er meer mensen in.', tel: (S, I) => I.bewoners, doel: 45, loon: 18000 },
  { id: 'biet-250', w: 'william', t: 'Oogst in totaal 250 bieten', z: 'Die bieten worden niet vanzelf gerooid! Ook deze niet. En die ook niet.', tel: n('oogst:biet'), doel: 250, loon: 18000 },
  { id: 'container-3', w: 'topslag', t: 'Container naar niveau 3', z: 'Stapelen! Zolang niemand aan de onderste zit.', tel: (S, I) => I.niv.container || 0, doel: 3, loon: 15000 },
  { id: 'kermis', w: 'gijs', t: 'Haal de kermis naar het dorp', z: 'Een reuzenrad! Dan kan ik de varkensrace van boven zien.', tel: n('zet:kermis'), doel: 1, loon: 28000 },
  { id: 'race-5', w: 'gijs', t: 'Win 5 varkensraces', z: 'Vijf keer winnen? Daar moet ik van huilen. Alvast.', tel: n('racewin'), doel: 5, loon: 15000 },
  { id: 'cafe-3', w: 'frenk', t: 'Dorpscafé naar niveau 3', z: 'Meer krukken. Mensen vallen er steeds af.', tel: (S, I) => I.niv.cafe || 0, doel: 3, loon: 25000 },
  { id: 'brouwerij', w: 'herman', t: 'Bouw Brouwerij De Dorst', z: 'Hebben jullie ook dorst? Ik ga het probleem bij de bron aanpakken.', tel: n('zet:brouwerij'), doel: 1, loon: 45000 },
  { id: 'dag-6', w: 'tieneke', t: 'Rond 6 dagopdrachten af', z: 'Ik hou het bij, hoor. Ik hou álles bij.', tel: n('dag'), doel: 6, loon: 30000 },
  { id: 'zes-op-3', w: 'roy', t: 'Krijg 6 gebouwen op niveau 3', z: 'Steen op steen op steen op steen. Mijn rug doet mee onder protest.', tel: (S, I) => I.n3, doel: 6, loon: 35000 },
  { id: 'sfeer-400', w: 'zwaan', t: 'Haal 400 sfeer', z: 'Meer kabouters. Altijd meer kabouters.', tel: (S, I) => Math.floor(I.sfeer), doel: 400, loon: 35000 },
  { id: 'vliegveld', w: 'wassenberg', t: 'Leg een vliegveldje aan', z: 'Strak in het zand, zo recht als een kaars. Volkel mag komen kijken.', tel: n('zet:vliegveld'), doel: 1, loon: 60000 },
  { id: 'niveau-5', w: 'grobouw', t: 'Krijg een gebouw op niveau 5', z: 'Zo hoog heb ik nog nooit hout naar boven zien gaan.', tel: (S, I) => I.max, doel: 5, loon: 60000 },
  { id: 'bewoners-80', w: 'joep', t: 'Kom op 80 inwoners', z: 'Tachtig mensen! Dat zijn honderdzestig linkerlaarzen. Of zoiets.', tel: (S, I) => I.bewoners, doel: 80, loon: 70000 },
  { id: 'opvoeren-8', w: 'marijn', t: 'Laat Marijn 8 keer opvoeren', z: 'Sneller kan altijd. Veilig is een ander verhaal.', tel: n('opvoeren'), doel: 8, loon: 50000 },
  { id: 'goudbiet', w: 'william', t: 'Richt De Gouden Biet op', z: 'Mijn hele leven heb ik gerooid. Nu wil ik er eentje die blijft staan.', tel: n('zet:goudbiet'), doel: 1, loon: 150000 },
  // Hoofdstuk 3: RKSV, atelier en schapen
  { id: 'kantine', w: 'joost', t: 'Bouw de kantine van de RKSV', z: 'Een veld zonder kantine is gewoon een wei. Eentje kan nog wel!', tel: n('zet:kantine'), doel: 1, loon: 25000 },
  { id: 'wedstrijd-3', w: 'joost', t: 'Win 3 thuiswedstrijden', z: 'Winnen is belangrijk. De derde helft is belangrijker.', tel: n('wedstrijdwin'), doel: 3, loon: 40000 },
  { id: 'atelier', w: 'frans', t: 'Bouw het atelier van Frans', z: 'Ik had al een atelier, maar ik weet niet meer waar.', tel: n('zet:atelier'), doel: 1, loon: 30000 },
  { id: 'kunst-5', w: 'frans', t: 'Laat Frans 5 kunstwerken maken', z: 'Vijf stuks! Of één stuk in vijf delen. Dat zien we wel.', tel: n('kunst'), doel: 5, loon: 60000 },
  { id: 'grond', w: 'william', t: 'Koop een stuk grond bij', z: 'Meer grond, meer bieten. En die worden ook niet vanzelf gerooid!', tel: n('grond'), doel: 1, loon: 75000 },
  { id: 'kroef', w: 'kroef', t: 'Bouw De Kroef', z: 'Een dorp vol aardappelen en geen fabriek? Dan zit je alleen maar te schillen.', tel: n('zet:kroef'), doel: 1, loon: 50000 },
  { id: 'kroef-1000', w: 'kroef', t: 'Lever 1.000 aardappelen aan De Kroef', z: 'De band staat aan. De koffie ook. Nu jij nog.', tel: n('kroef'), doel: 1000, loon: 90000 },
  { id: 'snack-5', w: 'hennie', t: 'Bak 5 keer snacks bij Hennie', z: 'Friet is de basis. Maar een mens leeft niet van friet alleen. Er moet een frikandel naast.', tel: n('snack'), doel: 5, loon: 70000 },
  { id: 'wol-40', w: 'tieneke', t: 'Scheer 40 wol', z: 'Schapen koop je op schapendag, elke zaterdag. Ik weet al wie er een trui nodig heeft.', tel: n('scheer'), doel: 40, loon: 200000 },
];
// Volgorde van de opdrachten in versie 1. Nooit aanpassen: zo weet het spel waar oude dorpen gebleven waren.
const TAAK_V1 = ['akkers', 'poot', 'oogst-aard', 'verkoop-aard', 'hout-pan', 'huisje', 'put', 'tuin', 'zitten', 'gezellig', 'bestrating', 'specie-lijm', 'steenhuis', 'bewoners-4', 'stal', 'big-geert', 'varken-bart', 'container', 'bieten', 'tent', 'feest', 'friettent', 'bewoners-10', 'cafe', 'speeltuin', 'sfeer', 'voetbal', 'kerk', 'bewoners-24'];
const PRAAT = ['Ik heb het bonnetje nog.', 'Wie heeft mijn fiets? O, Bart.', 'Houdoe!', 'Wie heeft er hier gebakken?', 'Ik ruik varkens. O nee, dat ben ik.', 'Zin in friet.', 'Niet tegen Tieneke zeggen.', 'Is het al vrijdag?', 'Mijn sok is nat.', 'Is het café al open?', 'WAT? IK HOOR NIKS, STRAALJAGER!', 'Wie heeft mijn kruiwagen?', 'Ik doe alsof ik werk.', 'Dat huis staat scheef.', 'Ge moet niks, ge mag alles.', 'Vroeger was hier alles bieten.', 'Ik ben de weg kwijt. Er is er maar één.'];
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
  dienst: { w: 'kroef', t: 'Nachtdienst gezocht', z: 'Bij De Kroef is iemand ziek. Of je vannacht even aan de band kunt staan. “Even” is acht uur.', k: [['Ik kom!', 'Je hebt 40.000 aardappelen gezien. Je ziet ze nu ook met je ogen dicht.', { eur: 700 }], ['Joep sturen', 'Joep kwam terug met loon, een haarnetje en een halve pallet piepers.', { aard: 30 }]] },
  piepers: { w: 'kroef', t: 'Vrachtwagen verloren lading', z: 'Voor De Kroef ligt de hele rotonde vol aardappelen. Tieneke doet er al verslag van.', k: [['Oprapen', 'Je mocht houden wat je kon dragen. Je had een kruiwagen bij.', { aard: 40 }], ['Verkeer regelen', 'Je stuurde iedereen naar Volkel. De Kroef vond het prachtig en betaalt.', { eur: 600 }]] },
  automaat: { w: 'hennie', t: 'De snackmuur zit vast', z: 'Er zit een kroket klem in de muur. En Joep, met zijn arm. Hij laat de kroket niet los.', k: [['Trekken', 'Joep schoot los, met kroket. De hele rij klapte en bestelde bij.', { eur: 90 }], ['Schudden', 'Alle luikjes gingen open. Gratis eten voor iedereen, en vlees over voor jou.', { vlees: 8 }]] },
  mayo: { w: 'hennie', t: 'Alarm in de friettent', z: 'De mayonaise is op. Er staan 30 man in de rij. Hennie kijkt je aan alsof jij een kip bent.', k: [['Zelf kloppen', 'Je arm is nu twee keer zo dik als de andere. Hennie betaalt € 45.', { eur: 45 }], ['Appelmoes!', 'Er viel een ijzige stilte. Daarna bestelde iedereen er nog een.', { eur: 30 }]] },
  patat: { w: 'hennie', t: 'Iemand zei “patat”', z: 'Een toerist bestelde “patat”. Hennie heeft de luiken dichtgegooid en ademt in een frietzak.', k: [['Toerist wegbrengen', 'Tot over de Maas. Hennie is je eeuwig dankbaar.', { eur: 40 }], ['“Frieten” uitleggen', 'De toerist slaagt voor het examen en geeft een flinke fooi.', { eur: 30 }]] },
  gijstip: { w: 'gijs', t: 'Een gouden tip', z: 'Gijs fluistert: “Zet alles op varken nummer 5.” Er lopen er maar vier.', k: [['Toch doen', 'Nummer 5 bleek een hond. Hij won met drie lengtes voorsprong.', { eur: 60 }], ['Hoofd schudden', 'Gijs knikt. “Dat zei nummer 5 ook al.” Je vindt € 10 in je zak.', { eur: 10 }]] },
  volkel: { w: 'gijs', t: 'Lage vlieger', z: 'Een straaljager vloog zo laag dat Gijs nu een scheiding in het haar heeft.', k: [['Zwaaien', 'De piloot zwaait terug en laat per ongeluk € 40 vallen.', { eur: 40 }], ['Klacht indienen', 'Niemand kon je verstaan. Er vloog net iets over. Je krijgt € 15 voor de moeite.', { eur: 15 }]] },
  hendig: { w: 'ton', t: '#hendig', z: 'Ton heeft een uitvinding: een winkelkar met een winkelkar erin.', k: [['#hendig!', 'Hij past door geen enkele deur, maar je krijgt er een lading boodschappen bij.', { boods: 8 }], ['Niet #hendig', 'Ton is er stil van. Voor het eerst sinds 1998. Je krijgt zwijggeld.', { eur: 700 }]] },
  gangpad: { w: 'ton', t: 'Opstopping in gangpad 3', z: 'Tieneke en Hennie staan al twee uur te kletsen bij de augurken. Niemand kan erdoor.', k: [['Meekletsen', 'Je weet nu alles over augurken en over je buren. Iemand gaf je per ongeluk een envelop.', { eur: 900 }], ['Omrijden via de vla', 'Een glibberige keuze. Je glijdt zo langs de kassa, met een volle kar.', { boods: 6 }]] },
  piep: { w: 'marijn', t: 'Er piept iets', z: 'Marijn hoort een piepje in je auto. Je hebt geen auto.', k: [['Toch laten nakijken', 'Het was een muis. Marijn heeft de olie ververst. De muis rijdt weer als een zonnetje.', { eur: 800 }], ['Zelf piepen', 'Marijn legt je op de brug en vindt geld in je broekzak.', { eur: 600 }]] },
  trekker: { w: 'marijn', t: 'Trekker met spoiler', z: 'Marijn heeft de trekker van William opgevoerd. William is al in België.', k: [['Achterna!', 'Je vindt William bij een frietkraam. Alles is gerooid, ook drie voortuinen. Je krijgt een kist bieten.', { biet: 15 }], ['Laten gaan', 'William stuurt een kaartje en een vergoeding.', { eur: 900 }]] },
  proeven: { w: 'knoeris', t: 'Even proeven', z: '“Gij het honger!” Het was geen vraag. Er ligt al een halve koe op je bord.', k: [['Aanvallen', 'Na het negende stuk zag je sterretjes. Na het tiende applaus. De rest mag mee.', { vlees: 10 }], ['“Ik ben vegetariër”', 'Het werd doodstil. Daarna kreeg je een kipfilet, “want dat is groente”.', { eur: 700, vlees: 2 }]] },
  weegschaal: { w: 'knoeris', t: 'De weegschaal is kapot', z: 'De weegschaal van de Knoeris Hoeve is bezweken onder één bestelling. Die van jou.', k: [['Op gevoel wegen', 'Het gevoel zei: meer. Je tilt je een breuk.', { vlees: 8 }], ['Marijn bellen', 'Marijn repareert hem met een krik. Je krijgt een bedankje in contanten.', { eur: 800 }]] },
  marsh: { w: 'poetje', t: 'Marshmallow-alarm', z: 'Poetje heeft 300 marshmallows en één stokje.', k: [['Harken halen', 'Geniaal! Twaalf marshmallows per hark. Het halve dorp betaalt entree.', { eur: 1100 }], ['Rauw opeten', 'Je plakt van binnen dicht. Poetje geeft je hout, “voor de warmte”.', { hout: 15 }]] },
  rook: { w: 'poetje', t: 'Rooksignalen', z: 'Poetje stuurt met het kampvuur een bericht naar Volkel. Per ongeluk staat er: “Te koop, dorp.”', k: [['Snel uitwuiven', 'Te laat, er zijn al drie bezichtigingen geweest. Je hield er een aanbetaling aan over.', { eur: 1300 }], ['Prijs verhogen', 'Niemand wilde Tieneke erbij nemen. Je kreeg wel een doos stenen van een geïnteresseerde.', { steen: 12 }]] },
  fiets: { w: 'bartjans', t: 'Een prachtige fiets', z: 'Bart Jans biedt je een fiets aan. Het is je eigen fiets.', k: [['Terugkopen', 'Bart was zo in de war dat jij geld toe kreeg.', { eur: 1000 }], ['Hem de sleutel verkopen', 'Bart is dolblij. “Eindelijk een sleutel die past!”', { eur: 1200 }]] },
  derdehelft: { w: 'joost', t: 'De derde helft', z: 'Joost heeft de kantine om twaalf uur gesloten. Alleen zit iedereen er nog in.', k: [['Meedoen', 'Om half vijf zong je het clublied. Er bleek geen clublied te zijn. Nu wel.', { eur: 700 }], ['Glazen ophalen', 'Je vindt 61 glazen, een schoen en een envelop voor de moeite.', { eur: 900 }]] },
  scheids: { w: 'joost', t: 'Scheidsrechter kwijt', z: 'De scheids is niet komen opdagen. Joost heeft een fluitje en een glas, en kan er maar één vasthouden.', k: [['Zelf fluiten', 'Je gaf acht keer buitenspel tegen een schaap. Iedereen vond het terecht.', { eur: 800 }], ['Tieneke laten fluiten', 'Dat fluitje was niet nodig. Beide clubs betaalden om het te laten stoppen.', { eur: 1000 }]] },
  verf: { w: 'frans', t: 'Alles is paars', z: 'Frans zocht zijn paarse verf. Hij stond erin. En daarna overal.', k: [['Zo laten', 'Een museum uit Eindhoven kocht je stoep.', { eur: 1100 }], ['Schoonmaken', 'Onder de verf zaten nog prima bakstenen.', { steen: 14 }]] },
  expositie: { w: 'frans', t: 'Lege expositie', z: 'Frans opent een expositie, maar is de schilderijen vergeten. Er hangen alleen spijkers.', k: [['Klappen', 'Iedereen klapt mee. “Zo leeg! Zo raak!” De entree is voor jou.', { eur: 1200 }], ['Iets ophangen', 'Je hing je jas op. Verkocht. Je krijgt er hout voor terug.', { hout: 18 }]] },
  brug: { w: 'bartjans', t: 'Brug te koop', z: 'Bart Jans heeft net een brug gekocht van Joep. Er is alleen geen water.', k: [['Walter bellen', 'Walter graaft een sloot, Bart verkoopt kaartjes. Iedereen blij, behalve de sloot.', { eur: 1400 }], ['Brug slopen', 'Prima stenen! Bart verkoopt nu “een historisch gat”.', { steen: 10, specie: 4 }]] },
};
// Dagopdrachten: [teller, tekst, aantal, vanaf opdracht]
const DAG = [
  ['oogst:aard', 'Oogst 45 aardappelen', 45, 6], ['oogst:biet', 'Oogst 40 bieten, ze rooien zichzelf niet', 40, 6], ['event', 'Maak 4 gekke dingen mee', 4, 6], ['order', 'Lever 4 bestellingen', 4, 6],
  ['gevangen', 'Vang 3 keer het losse varken', 3, 6], ['rondje', 'Geef Herman 3 rondjes', 3, 6], ['klets', 'Maak 6 praatjes', 6, 6], ['joep', 'Koop 3 dingen uit de aanhanger van Joep', 3, 6], ['friet', 'Breng 30 aardappelen naar Hennie', 30, 6],
  ['opjagen', 'Laat Tieneke 2 keer schreeuwen', 2, 6], ['race', 'Doe mee aan 4 varkensraces', 4, 8], ['racewin', 'Win een varkensrace', 1, 8], ['varken', 'Verkoop 4 varkens', 4, 16], ['feest', 'Geef een dorpsfeest', 1, 20],
  ['groei', 'Laat een gebouw verbeteren', 1, 32], ['koop:boods', 'Haal 20 boodschappen bij Ton', 20, 30], ['vreten', 'Eet 10 stukken vlees bij de Knoeris Hoeve', 1, 34], ['fik', 'Stook 2 fikkies met Poetje', 2, 36], ['balletje', 'Speel 4 keer balletje-balletje', 4, 38], ['opvoeren', 'Laat Marijn iets opvoeren', 1, 33], ['snack', 'Bak 3 keer snacks bij Hennie', 3, 24], ['wedstrijd', 'Speel 2 thuiswedstrijden met de RKSV', 2, 60], ['kunst', 'Laat Frans een kunstwerk maken', 1, 62], ['kroef', 'Lever 300 aardappelen aan De Kroef', 300, 65],
];
// Hiervan telt in de ranglijst alleen de sfeer van de eerste mee
const BIJZONDER = ['kroef', 'kantine', 'atelier', 'grootschaap', 'reuzenbiet', 'frietpan', 'station', 'goudbiet', 'vliegveld', 'kermis', 'brouwerij', 'camping', 'brandweer', 'coop', 'garage', 'knoeris', 'kraam', 'fontein', 'kerk', 'voetbal', 'speeltuin', 'cafe', 'winkel', 'friettent', 'tent'];
// Samen bouwen: één project tegelijk, voor alle spelers. Id's nooit wijzigen (staan online), nieuwe achteraan toevoegen.
const PROJECT = [
  { id: 'p1', w: 'william', ding: 'reuzenbiet', t: 'De Reuzenbiet', z: 'Een biet zo groot dat ze hem in Volkel op de radar zien. En nee, die rooit zichzelf ook niet.', nodig: { biet: 2500, steen: 1200, specie: 600 } },
  { id: 'p2', w: 'hennie', ding: 'frietpan', t: 'De grootste frietpan', z: 'Eén pan voor heel Brabant. Zeg “patat” en je mag erin.', nodig: { aard: 5000, hout: 1500, vlees: 600 } },
  { id: 'p3', w: 'grobouw', ding: 'station', t: 'Station Odiliapeel', z: 'Er is geen spoor en geen trein. Maar een station hebben we straks wel.', nodig: { steen: 3500, hout: 2500, lijm: 800 } },
];
const DEEL = 1 / 3; // zoveel van elk materiaal mag één speler hooguit leveren
// Weekstrijd: elke week de volgende. WEEK1 is de week van 28 december 2026.
const WEEK1 = 2974, WEEK = [
  { tel: 'oogst:biet', w: 'william', t: 'Wie rooit de meeste bieten?', z: 'Die bieten worden niet vanzelf gerooid! Deze week telt elke biet.', wat: 'bieten' },
  { tel: 'gevangen', w: 'geert', t: 'Wie vangt de meeste varkens?', z: 'Ze lopen overal los. Bart zegt dat het de mijne zijn. Ik zeg dat het die van Bart zijn.', wat: 'gevangen' },
  { tel: 'oogst:aard', w: 'hennie', t: 'Wie oogst de meeste aardappelen?', z: 'Friet begint op het land. En eindigt bij mij.', wat: 'aardappelen' },
  { tel: 'racewin', w: 'gijs', t: 'Wie wint de meeste varkensraces?', z: 'Een hele week racen. Ik heb alvast zakdoekjes gekocht.', wat: 'gewonnen' },
];
// Streken bij een ander. Er gaat nooit iets kapot en niemand raakt iets kwijt.
const STREEK = {
  varken: { t: 'Varkens loslaten', z: 'Drie varkens rennen door het dorp. Vangen levert ze geld op.', n: 3, doe: 'Er rennen drie varkens rond', in: 'heeft drie varkens losgelaten in je dorp! Vang ze voor een vindersloon.' },
  kabouter: { t: 'Kabouterplaag', z: 'Acht kabouters gaan er wandelen. Ze kijken iedereen aan.', n: 8, doe: 'Acht kabouters wandelen naar binnen', in: 'heeft acht wandelende kabouters gestuurd! Vang ze, voordat ze gaan staren.' },
  polonaise: { t: 'Polonaise sturen', z: 'Het hele dorp moet meedoen. Ook wie niet wil.', n: 0, doe: 'POLONAISE!', in: 'heeft een polonaise door je dorp gestuurd! Niemand kon ontsnappen.' },
};
// Per versie wat er nieuw is; spelers zien alles sinds hun vorige bezoek
const NIEUWS = {
  12: ['<strong>Verbeteren lukt weer altijd:</strong> tik één keer voor het geld en nog een keer om het gebouw te openen. Ook bij de brouwerij en het vliegveldje.'],
  11: ['<strong>De Kroef:</strong> de aardappelfabriek van Odiliapeel! Bouw hem bij Herman. Je inwoners gaan er werken en je piepers brengen er het meeste op.', '<strong>Snacks bij Hennie:</strong> frikandellen, kroketten, bitterballen en meer. De snack van de dag betaalt dubbel.'],
  8: ['<strong>Het strafbankje:</strong> Tieneke controleert de ranglijst. Een dorp dat niet kan kloppen, doet niet meer mee voor de punten en de bekers.', '<strong>Eerlijkere weekstrijd:</strong> vanaf de volgende oogstweek tellen per 45 seconden hooguit 50 akkers mee.'],
  3: ['<strong>Hoofdstuk 2:</strong> 30 nieuwe opdrachten, op weg naar Odiliapeel City.', '<strong>Verbeteren:</strong> laat gebouwen groeien tot niveau 5, met verdiepingen en meer inkomsten.', '<strong>Elke dag drie dagopdrachten.</strong> Meer dagen achter elkaar geeft meer beloning.', '<strong>Nieuwe gezichten:</strong> Ton van de Coop, Marijn, de Knoeris Hoeve, Poetje en Bart Jans.'],
  7: ['<strong>Meer ruimte:</strong> je kavel is meteen 4 tegels breder en dieper, en je kunt grond bijkopen onder Bouwen.', '<strong>RKSV Odiliapeel:</strong> bouw de kantine van Joost Bens en speel thuiswedstrijden.', '<strong>Atelier:</strong> Frans Geenen maakt kunst van je spullen. Een fortuin waard, of € 3.', '<strong>Schapendag:</strong> elke zaterdag lopen er overal schapen en is het markt.'],
  6: ['<strong>Samen bouwen:</strong> lever met alle spelers spullen voor De Reuzenbiet. Iedereen die meehelpt, krijgt er zelf een.', '<strong>Weekstrijd:</strong> elke week een andere wedstrijd, met een beker voor de top 3.', '<strong>Streken:</strong> ga bij iemand op bezoek en laat varkens of kabouters los. Er gaat niks kapot.', 'Je vindt het allemaal onder <strong>Vrienden</strong>.'],
  5: ['<strong>Eerlijke klok:</strong> het spel kijkt niet meer naar de klok van je telefoon. Vooruitzetten helpt dus niet meer. Alles wat je gebouwd hebt, blijft staan.', '<strong>Eerlijke punten:</strong> van elk bijzonder gebouw telt de sfeer in de ranglijst één keer. Een hele akker vol Gouden Bieten is mooi, maar levert geen extra punten op.'],
  4: ['<strong>Draaien:</strong> gebouwen kunnen nu helemaal rond, met een echte achterkant. Tik op een gebouw en kies Draai.', '<strong>Bestrating weghalen:</strong> ga naar Bouwen, Wassenberg en kies Bestrating weghalen.', '<strong>Coop en garage:</strong> die bouwt Herman nu.'],
};

// Schapendag: ruilen met bekenden. Drie aanbiedingen per uur, elk één keer. eur wordt voor grote dorpen hoger.
const AANBOD = [
  { w: 'joep', t: 'Bijna een schaap', z: 'Het is een hond met een trui aan. Maar wel een lieve.', geef: { eur: 40 }, krijg: { schaap: 1 } },
  { w: 'william', t: 'Bieten voor wol', z: 'Voor sokken. Die breien zichzelf niet.', geef: { wol: 6 }, krijg: { biet: 30 } },
  { w: 'hennie', t: 'Schaap met honger', z: 'Dit schaap heeft al mijn friet op. Neem mee!', geef: { aard: 25 }, krijg: { schaap: 1 } },
  { w: 'knoeris', t: 'Ruilen tegen vlees', z: 'Gij het honger! Ik geef vlees, gij geeft wol. Het schaap houdt gij zelf.', geef: { wol: 5 }, krijg: { vlees: 12 } },
  { w: 'grobouw', t: 'Isolatie', z: 'Wol in de muur is lekker warm. Bakstenen heb ik genoeg.', geef: { wol: 8 }, krijg: { steen: 30 } },
  { w: 'ton', t: 'Actie: wol in de bonus', z: 'Twee tassen boodschappen voor wat wol. #hendig', geef: { wol: 5 }, krijg: { boods: 14 } },
  { w: 'bartjans', t: 'Uniek onzichtbaar schaap', z: 'Heel zeldzaam. Kijk maar, je ziet hem niet.', geef: { eur: 60 }, krijg: { wol: 1 } },
  { w: 'frans', t: 'Wolk op poten', z: 'Ik wilde een wolk schilderen. Hij liep weg. Neem jij hem?', geef: { hout: 10 }, krijg: { schaap: 1 } },
  { w: 'joost', t: 'Bierviltjes van vilt', z: 'Echte vilt komt van een schaap. Dat wist ik ook pas na het achtste biertje.', geef: { wol: 7 }, krijg: { eur: 170 } },
  { w: 'poetje', t: 'Warme sokken', z: 'Dan hoef ik minder te stoken. Een beetje minder.', geef: { wol: 4 }, krijg: { hout: 25 } },
  { w: 'roy', t: 'Lijm voor een schaap', z: 'Ik heb per ongeluk een schaap aan de muur geplakt. Hij is weer los.', geef: { steen: 15 }, krijg: { schaap: 1 } },
  { w: 'marijn', t: 'Schapenvacht voor de trekker', z: 'Voor op de stoel. En eentje voor de motor, die heeft het koud.', geef: { wol: 9 }, krijg: { eur: 220 } },
];
const SCHAAPNAAM = ['Wolfgang', 'Bèhatrix', 'Truitje', 'Sjaak Schaap', 'Lamsoor', 'Wolletje', 'Krulbert', 'Mèhlanie', 'Pluisje', 'Ooi Ooi', 'Vachteline', 'Sokkie'];
const TEGEN = ['FC De Kale Knie', 'SV Altijd Buitenspel', 'VV Net Naast', 'De Houten Klazen', 'FC Zondagochtend', 'Volkel 14', 'VV Eigen Doel'];
const TITEL = [['Naakte', 'Verdwaalde', 'Boze', 'Vergeten', 'Halve', 'Eenzame', 'Dansende', 'Doorweekte'], ['biet', 'dakpan', 'koe', 'kruiwagen', 'dinsdag', 'kliko', 'boerin', 'gehaktbal'], ['in de mist', 'bij Volkel', 'met spijt', 'zonder reden', 'op zondag', 'nummer 7', 'van achteren', 'met mayonaise']];
