# Odiliapeel, het spel

Een grappig bouwspel over een dorp vol bekenden. Speel het op <https://daanzwanenburg-spec.github.io/odiliapeel/>.

Geen installatie of bouwstap nodig: het zijn gewone webbestanden.

| Bestand | Wat staat erin |
|---|---|
| `js/data.js` | Personen, uitspraken, prijzen, opdrachten en gebeurtenissen |
| `js/sprites.js` | Alle tekeningen |
| `js/game.js` | Het spel zelf |
| `js/dorpsleven.js` | RKSV, De Kroef, atelier, schapendag en grond bijkopen |
| `js/samen.js` | Ranglijst en op bezoek gaan |
| `js/samenspel.js` | Samen bouwen, weekstrijd en streken |
| `js/instellingen.js` | Koppeling met de Firebase-database |
| `firebase-regels.json` | Beveiligingsregels, plak deze in Firebase bij Realtime Database, tabblad Rules |

Zonder `sleutel` in `js/instellingen.js` werkt het spel gewoon, maar zonder de knop Vrienden.
