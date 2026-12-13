# Träning

Min egen träningslogg för gymmet och löpningen. Appen är en webbapp (PWA) som sparas på hemskärmen och fungerar helt offline. All data ligger bara på telefonen, i IndexedDB. Det finns inga konton och ingen server.

- Tre färdiga helkroppspass med stretch. Du kan också sätta ihop egna mallar av ungefär 100 färdiga övningar och lägga till egna övningar.
- Ett nytt pass fylls i från förra gången du körde samma mall, och förra resultatet står bredvid varje set.
- Ett set loggas med ett tryck, eller två om du ändrar vikten.
- Vilotimern startar av sig själv, och skärmen hålls tänd medan appen är öppen.
- Grafer över vikt och uppskattat 1RM, med personbästa markerat.
- Historik, löpning med tempo, samt backup till en JSON-fil.

## Färdiga pass

Appen kommer med tre helkroppspass på ungefär en timme vardera. De är byggda kring fria vikter och skivstång, och allt görs vid en och samma station: en skivstångsställning med bänk, och hantlar i närheten. Du slipper alltså springa mellan maskiner. Kör dem i tur och ordning, A, B, C, A …

| Pass | Övningar | Uppskattad tid |
|---|---|---|
| **Helkropp A** | Knäböj 3×5 · Bänkpress 3×5 · Skivstångsrodd 3×8 · Rumänska marklyft 3×8 | ca 65 min |
| **Helkropp B** | Marklyft 3×5 · Militärpress 3×5 · Chins 3×8 · Utfallssteg med hantlar 3×10 | ca 60 min |
| **Helkropp C** | Frontböj 3×6 · Lutande hantelpress 3×8 · Hantelrodd 3×10 · Hip thrust 3×10 · Fransk press 3×10 | ca 60 min |

**Stretch efter varje pass (ca 7 min).** Varje stretch hålls 30 sekunder per sida:
- Höftböjarstretch
- Hamstringsstretch
- Duvan
- Bröststretch mot ställningen
- Lats-stretch i ställningen

Rutinen avslutas med barnets position i 45 sekunder.

Stretchen loggas med ett tryck på **Starta**. Då startar en hålltimer som piper när tiden är slut. Med **+** och **−** ändrar du hålltiden, och den andra sidan följer med.

Passen är vanliga mallar, så du kan ändra eller radera dem som du vill. Om du redan hade installerat appen läggs de till vid uppdateringen, och det du redan har lagt in ändras inte.

## Kom igång på datorn

Kräver Node.js 22 eller senare.

```bash
npm install      # första gången
npm run dev      # startar appen på http://localhost:5173
npm test         # kör testerna (1RM, personbästa, passlogik, backup)
npm run build    # bygger den färdiga appen till mappen dist/
```

`npm run dev` skriver också ut en adress som börjar med `http://192.168…`. Den kan du öppna på telefonen om den är på samma wifi. För att installera appen och använda den offline måste den däremot ligga på en https-adress (se nedan).

## Publicera gratis på GitHub Pages

Repot innehåller ett färdigt arbetsflöde (`.github/workflows/deploy.yml`). Det bygger appen, kör testerna och publicerar resultatet varje gång `main` uppdateras.

Engångsinställning:

1. Gå till repot på GitHub, sedan **Settings → Pages**.
2. Välj **GitHub Actions** under **Build and deployment → Source**.
3. Lägg in koden på `main`, antingen genom att slå ihop arbetsgrenen eller med en push. Arbetsflödet startar av sig självt. Du kan också köra det för hand under fliken **Actions**.
4. Efter någon minut ligger appen på `https://pilotens.github.io/Training/`. Den exakta adressen står under **Settings → Pages**.

Koden blir synlig för alla, eftersom repot är publikt, men din träningsdata lämnar aldrig telefonen.

## Installera på iPhone

1. Öppna adressen i **Safari**.
2. Tryck på **Dela** (fyrkanten med pilen) och välj **Lägg till på hemskärmen**.
3. Öppna sedan alltid appen via ikonen på hemskärmen.

> **Viktigt:** Appen på hemskärmen har sin egen lagring, skild från Safari. Det du loggar i Safari syns alltså inte i hemskärmsappen. Använd bara ikonen.

Under **Mer** står det om iOS har lovat att inte rensa lagringen automatiskt.

## Uppdatera appen

1. Ändra koden och lägg in den på `main`. Då publiceras den nya versionen automatiskt.
2. Öppna appen på telefonen. Efter en liten stund visas raden **"En ny version av appen finns"**.
3. Tryck på **Uppdatera**.

Din data påverkas inte av en uppdatering. Versionsnumret och byggdatumet står längst ner på skärmen **Mer**.

## Backup

All data finns bara på telefonen, så gör en backup då och då.

**Ta backup:** Gå till **Mer → Backup → Exportera backup**. Välj **Spara i Filer** i delningsmenyn, gärna i iCloud Drive. Filen heter till exempel `traning-backup-2026-12-12.json` och innehåller allt: övningar, mallar, pass, löprundor och inställningar.

**Återställa eller byta telefon:**

1. Installera appen på den nya telefonen enligt stegen ovan.
2. Gå till **Mer → Backup → Importera backup…** och välj filen.
3. Appen visar vad filen innehåller och frågar om du vill fortsätta. Importen **ersätter** all data i appen. Om filen är trasig ändras ingenting.

## Så fungerar appen

**Logga ett pass**
1. Tryck på en mall under **Träna**. Passet fylls i med samma vikter och reps som förra gången du körde mallen.
2. Panelen längst ner gäller nästa set. Tryck på antalet reps du gjorde, så sparas setet och vilotimern startar.
3. Om du ändrar vikten med **+** eller **−** följer de kommande seten i övningen med.
4. Pilarna **‹ ›** visar fler eller färre reps. Du kan också trycka på vikten och skriva in en exakt siffra.
5. Tryck på ett loggat set om du vill rätta eller ta bort det.
6. Om du trycker på ett set som inte är loggat än blir det nästa set som loggas.

**Vilotimer**
- Vilotiden ställs in per övning under **Mer → Övningar**.
- Timern räknar från en sluttid, så den visar rätt även om skärmen har varit släckt.
- När vilan är slut hörs ett pip och skärmen blinkar grönt.
- På iPhone kan en webbapp inte vibrera och inte väcka en låst telefon. Därför hålls skärmen tänd så länge appen är öppen. Det kan du stänga av under **Inställningar**.
- Pipet hörs inte om telefonen står på ljudlöst.

**1RM och personbästa**
- Uppskattat 1RM räknas med Epleys formel: vikt × (1 + reps/30). Ett set med 1 rep ger själva vikten.
- Set med fler än 12 reps räknas inte, eftersom uppskattningen då blir för osäker.
- Personbästa är tyngsta set, med flest reps vid lika vikt, och högsta uppskattade 1RM.
- För kroppsviktsövningar räknas flest reps och tyngsta extravikt.
- I grafen har personbästa en guldring. Tryck eller dra i grafen för att se ett enskilt pass. Där står "nytt rekord" om du slog ett rekord i det passet.

**Löpning**
- Logga datum, distans och tid. Tempot räknas ut automatiskt.
- Under **Utveckling → Löpning** finns grafer över tempo och distans, med snabbaste tempo och längsta runda markerade.

## Projektstruktur

```
src/
  types.ts           datamodellen
  db/db.ts           IndexedDB: läsa, spara, backup
  db/seed.ts         de färdiga övningarna
  lib/calc.ts        1RM, personbästa, rekord, tempo (+ calc.test.ts)
  lib/workout.ts     förifyllning från förra passet, set-logik (+ test)
  lib/backup.ts      exportformat och kontroll vid import (+ test)
  lib/rest.ts        vilotimern
  screens/           en fil per skärm
  components/        graf, övningsväljare, ark, flikar m.m.
```
