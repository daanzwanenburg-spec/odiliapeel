# Odiliapeel, het spel

Mensen spelen dit spel echt. Hun dorp staat alleen in de localStorage van hun eigen apparaat, dus een fout in een update is niet terug te draaien.

## Bij elke update
1. Verhoog `VERSIE` in `js/data.js` en alle `?v=` in `index.html` naar hetzelfde getal. Zo maakt het spel eerst een reservekopie en krijgt niemand oude en nieuwe bestanden door elkaar.
2. Draai `node test/controle.js` (Playwright nodig). Push alleen als alles slaagt.
3. Push naar `main` zet het spel direct online via GitHub Pages.

## Wat nooit mag
- `id` van een opdracht of `TAAK_V1` veranderen. Nieuwe opdracht: nieuw id, en schuif de getallen in `vanaf`, `t` en `FASE` mee.
- De sleutel van een gebouw of meubel in `DING` hernoemen zonder regel in `HERNOEMD`.
- Een gebouw groter maken: dan staat het bij spelers over iets anders heen.
- `SLEUTEL`, `KOPIE` of `v: 1` in een bewaard dorp veranderen.
- `test/dorpen-v*.json` aanpassen. Komt er een nieuw soort gegevens bij, voeg dan een nieuw bestand toe.

## Database
`firebase-regels.json` moet de eigenaar zelf in Firebase plakken. Gegevens van andere spelers zijn niet te vertrouwen: controleer en escape ze (zie `js/samen.js`).

## Echte mensen
De personages zijn echte mensen en bedrijven en de site is openbaar. Houd grappen vriendelijk: geen beschuldigingen (zoals oplichting of brandstichting), en niets over iemands gezondheid of lichaam.

## Tijd
Gebruik voor speltijd altijd `nu()` (tijd van de website, `js/bewaren.js`), nooit `Date.now()`. Een nieuw tijdveld dat in de toekomst kan liggen, hoort ook in `tijdHerstel`. Een nieuw bijzonder gebouw hoort in `BIJZONDER`.

## Samenspel
`project`, `week` en `streken` staan online onder `firebase-regels.json`; de eigenaar plakt die regels zelf in Firebase. Wijzig geen `id` in `PROJECT` en verschuif `WEEK` niet. Een ding met `win` is niet te koop; het aantal staat in `S.win`.

## Strafbankje

- `onmogelijk()` in `js/samen.js` keurt alleen dorpen af die echt niet kunnen. Maak je verbeteren sneller of komen er ploegen bij, pas de grens dan mee aan, anders worden eerlijke spelers gestraft.
- De straf haalt niets weg uit een dorp en verdwijnt zodra iemand een eerlijke versie terugzet.
- Zet geen namen of gegevens van spelers in de code. Enige uitzondering: `ANDERS` in `js/samen.js`, voor een naam die de eigenaar wil wijzigen.
