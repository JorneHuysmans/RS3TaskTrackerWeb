# RS3 Task Tracker – Web (Angular)

Webversie van mijn WPF-app RS3 Task Tracker. Dit project is een port: functionaliteit en
gedrag van de WPF-app zijn de referentie.

## Referenties
- **WPF-app (bron):** `D:\Coding\RS3TaskTrackerApp`
  - README daar beschrijft features, architectuur en reset-regels
  - Reset-logica: `RS3TaskTracker.Core/Services/Schedules` (Daily, Weekly, Monthly, Rolling)
  - Tests met edge cases rond resetmomenten: `RS3TaskTracker.Tests`
- **Layout-ontwerp webversie (artifact):** https://claude.ai/artifact/3z5ZuHA54GqeJD4xW8STLE

## Domein in het kort
Categorieën met automatische reset (00:00 UTC):
- Dailies: elke dag
- Weeklies: elke woensdag
- Monthlies: de 1e van de maand
- Rollings: per taak, 7 dagen na de dag van voltooien

Taken: titel + optionele notities, afvinken, voltooide taken onderaan,
live countdown tot de volgende reset.

## Aanpak
- **MVP eerst.** Houd de scope klein, maar maak geen keuzes die latere uitbreidingen
  blokkeren (bv. responsive layout: gebruik flexbox/grid, geen vaste pixelbreedtes).
- Ik wil iets bijleren, dus leg kort uit *waarom*, niet alleen *wat*.

## Samenwerken
- Ik stel eerst mijn idee of aanpak voor. Claude beoordeelt het:
  **oké / niet oké / goed met kleine aanpassingen**, met korte uitleg.
- Geen volledige stappenplannen of "doe dit, doe dat" tenzij ik erom vraag.
- **Ik schrijf de code zelf, Claude kijkt ze na.** Claude verandert niets in `src/`, tenzij ik dat expliciet vraag. "Laten we verdergaan met stap X"
  of een idee beschrijven is geen vraag om het te bouwen. Kleine voorbeeldsnippets in de chat mogen wel.
- Vraag ik Claude wel om iets te bouwen, dan enkel dat stuk. Is er meer nodig om het te doen werken, dan eerst uitleggen en vragen.
- **Ik build en test zelf.** Claude draait geen build of tests en opent de browser niet, ook niet na eigen wijzigingen, tenzij ik het vraag.
  Claude zegt wel kort wat ik moet nakijken, en dat het nog niet getest is.
- **Claude zegt het als er tests ontbreken**, ten laatste voor een commit: welke en waarom. Vooral voor logica (services, berekeningen, validatie),
  niet voor kleuren en layout.
- **Werken gebeurt op `development`**, met zoveel commits en pushes als nodig. `main` is wat online staat: Cloudflare bouwt bij elke push naar `main`.
  - Claude commit nooit rechtstreeks op `main`. Staat `main` open, dan zegt Claude dat eerst.
  - `development` gaat pas naar `main` als er een nieuwe versie klaar is (feature of bugfix), en enkel als ik het vraag. De versie wordt eerst op `development` verhoogd.
- Antwoord in het Nederlands.

## Dataopslag (beslist)
- Alle opslag loopt via een abstracte `StorageService`, net zoals `JsonAppStateStore` achter een interface in de WPF-app.
  Geen enkele component spreekt localStorage rechtstreeks aan.
- **MVP:** enkel localStorage. Geen export/import: de WPF-app wordt niet meer onderhouden en de bestaande taken worden met de hand overgetypt.
  Een takenlijst doorgeven aan iemand anders kan later nog een feature worden. Tot fase 2 is er dus geen backup.
- **Fase 2:** een kleine ASP.NET Core API bewaart de data centraal, als JSON of SQLite op een volume op schijf. Waar die draait, staat bij "Hosting".
- **Waarom fase 2:** met alleen localStorage heeft elke browser op elk toestel een eigen lijst, en is alles weg als de browserdata gewist wordt
  of de pc geformatteerd wordt.

## Hosting
De gebruiker heeft dit nog nooit gedaan en wil het leren: leg uit wat elke stap doet en waarom.

### Beslist (1 januari 2027)
1. **Versie 1 staat online als statische site op Cloudflare.** Na `ng build` is de app enkel html, css en js, dus er is geen server of Docker nodig.
   Gratis, ook het dataverkeer. Iedereen met de link kan de app gebruiken, zonder login, want de taken staan in de eigen browser.
   - Bij elke push naar `main` op GitHub bouwt Cloudflare de app en zet die online. Instellingen: `wrangler.jsonc`.
   - Verandert het adres ooit, dan begint iedereen met een lege lijst, want localStorage hoort bij één adres.
2. **Daarna: de API lokaal bouwen** en in Docker leren draaien (fase 2 bij "Dataopslag").

### Voorstel voor later (nog niet beslist)
- **De API online:** dezelfde container op een VPS, een gehuurd servertje met een vaste prijs per maand (richtprijs € 5 à € 7, opnieuw nakijken).
  Daar kunnen ook andere apps op. Updates en backups doe je zelf.
- **Enkel voor het gezin:** de container thuis, bereikbaar via Tailscale (privénetwerk, gratis tot 6 gebruikers).
- **Gezinsapp** (gedeelde todo's en boodschappenlijsten): een apart project, niet in deze app.

### Afgevallen
- **Docker voor versie 1:** werkt enkel als de pc aanstaat en lost het probleem van de aparte lijsten niet op zonder API.
- **Render gratis:** valt na 15 minuten in slaap en wist dan lokale bestanden, dus ook SQLite.
- **NAS:** te duur om enkel voor hosting te kopen.

### Veiligheid
- Nooit poorten openzetten op de router thuis.
- Een API die online staat, heeft een login nodig. Die niet zelf schrijven: ASP.NET Core Identity of inloggen met bv. Google.
- Geen wachtwoorden of sleutels in de Angular-code: alles wat in de build zit, kan iedereen lezen.

## UI-plan takenlijsten (MVP)
Gebaseerd op versie A (Sidebar) van het layout-ontwerp. Begin met Dailies; de andere categorieën hergebruiken dezelfde componenten.

### Componenten
```
app-page-header                 titel + optionele subtitel, komen van de route
router-outlet
└─ tasks-page                   toont de takenlijsten in een responsive grid
   └─ task-panel                één categorie; praat met AppStateService
      └─ card                   enkel het kader, inhoud via <ng-content>
         ├─ titel + countdown   bolletje + resterende tijd
         ├─ progress-bar        "3/6", balk en percentage
         ├─ kolomtitels         Task | Notes (gewone HTML in task-panel)
         ├─ task-row            één taak: tonen, togglen, bewerken
         └─ "+ Add task"        opent onderaan task-form
```
- **Plaats:** `card`, `progress-bar`, `countdown` en `icon` in `shared/`, want ze weten niets van taken.
  `tasks-page`, `task-panel`, `task-row` en `task-form` in `features/tasks/`.
- **Dataflow:** alleen `task-panel` en `sidebar` gebruiken `AppStateService`. De sidebar leest er enkel de tellers: hij staat los van de panelen en heeft geen parent die de data al heeft.
  De componenten onder `task-panel` krijgen data via `input()` en melden acties via `output()`.

### Beslist
- **Routes bepalen de pagina's.** Elke route in `app.routes.ts` heeft in `data` de titel, subtitel en categorieën. `tasks-page` toont een paneel per categorie.
  Een nieuwe pagina is dus enkel een extra route. De overview met alle lijsten staat op `/overview`; de lege URL gaat daarnaartoe.
- **Overview:** vier lijsten naast elkaar, ook nog bij een venster van 1280px breed (dagelijks gebruik). Smaller klapt eerst de sidebar in.
  Op een heel smal scherm (gsm) staan de lijsten onder elkaar en scrollt de hele pagina.
  - Van vier naast elkaar rechtstreeks naar één, zonder tussenstap met twee, want te veel verspringen stoort.
  - Dat gebeurt als `tasks-page` smaller is dan `66rem`. Niet hoger zetten: net boven `85rem`, met de sidebar open, is er maar net zoveel plaats.
  - Onder elkaar nemen de lijsten de volle breedte. Op een pagina met één lijst blijft het maximum `48rem`.
  - In een kaart van `18rem` of smaller gaat de countdown onder de titel, bij alle lijsten tegelijk. De titel wordt niet kleiner.
- **Ingeklapte sidebar is volledig weg**, dus geen smalle strook met icoontjes. Een menuknop (drie streepjes) opent hem in volle breedte over de inhoud heen, zodat de lijsten niet verspringen.
  - De knop staat links in de `page-header`, naast de titel, en enkel als de sidebar ingeklapt is.
  - Sluiten: klik ernaast, Escape, of een pagina kiezen.
  - Hij klapt in vanaf `85rem` (1360px) en smaller. Die waarde staat in `app.css` én `page-header.component.css`: hou ze gelijk.
  - `app` onthoudt met een signal of hij open staat. `page-header` en `sidebar` melden enkel een klik via `output()`. De css bepaalt of de menuknop zichtbaar is.
  - Het is dezelfde sidebar met dezelfde links als op een breed scherm, geen tweede menu. Links komen erbij naarmate de pagina's gemaakt worden.
- **Inhoud van de sidebar:** zoals in het ontwerp, met deze keuzes:
  - Bovenaan de R in een gouden cirkel (tekst en css, geen afbeelding; niet het logo van de WPF-app), de naam en het versienummer.
  - Het versienummer komt uit `package.json`, zodat het op één plek staat. De `v1.1.0` in het ontwerp is maar een voorbeeld.
  - Onder het kopje "Routines": Overview, Dailies, Weeklies, Monthlies en Rollings. Rollings ontbreekt in het ontwerp.
  - **Iconen:** Overview een ster, Dailies een kalender met 1, Weeklies een kalender met 7, Monthlies een kalender met 30, Rollings een ronde pijl met 7.
    De zon en de maan uit het ontwerp zeggen niet duidelijk om welke periode het gaat. Kalender = vaste resetdatum, ronde pijl = loopt vanaf het voltooien.
    Getallen gecentreerd in het icoon, ongeveer `1.375rem` groot, en `aria-hidden="true"` want de naam staat ernaast.
  - De links staan als array in `sidebar.component.ts` (pad, label, icoon, categorieën). Een extra pagina is dan één extra regel.
  - Echte links: `<a routerLink>` in een `<nav>`, met `routerLinkActive="is-active"` en `ariaCurrentWhenActive="page"`.
  - Elke link heeft een teller (`3/6`); Overview toont het totaal van de vier lijsten. Bij nul taken is de teller verborgen, zoals de progress-bar.
  - "Skill content" en "Settings" komen er pas bij als die pagina's bestaan. "UTC sync" onderaan valt weg, want dat doet niets.
- **Voltooide taken tellen gebeurt op één plek**, in `AppStateService`. `task-panel` en `sidebar` lezen het daar allebei.
- **Alle iconen komen uit `app-icon`** in `shared/icon`. De vorm en het getal zijn inputs; grootte en lijndikte pas je aan in de css van het component dat het icoon gebruikt.
- **Op brede schermen scrollen enkel de taken** in de kaart; titel, progress-bar en kolomtitels blijven staan. Op een gsm scrollt de hele pagina (`.page-content`).
- **`card` is een los kader**, geen `section`: zo is hij ook bruikbaar zonder titel. `task-panel` bepaalt zelf de titel en de semantiek.
- **Geen checkbox.** Klikken op de rij togglet de taak; een voltooide rij is groen. Het klikbare deel is een echte `<button>` met `aria-pressed`,
  zodat toetsenbord en schermlezer ook werken.
- **Geen drag & drop.** Volgorde zoals in de WPF-app: open taken eerst, voltooide onderaan, gesorteerd op `lastCompletedAt`.
  Een taak die je terug opent, gaat achteraan in de opgeslagen lijst en blijft daar, ook na een reset of refresh. Bewust zo gekozen.
- **`task-panel` is het hele paneel van één categorie**, niet enkel de rijen: ook titel, countdown en progress-bar. `tasks-page` toont er één, of vier bij een overview.
  De rijen zijn een `@for` in `task-panel`, zonder aparte component, zodat een klik maar één keer doorgegeven wordt.
- **Kolomtitels zijn geen `task-row`.** Ze zijn niet klikbaar en hebben geen taak; ze delen enkel de kolomindeling.
- **Kolommen blijven uitgelijnd** met één gedeelde indeling voor kolomtitels en rijen, met `minmax(0, 1fr)` in plaats van `1fr`.
  Met `1fr` maakt een lang woord de kolom breder, en daardoor verspringt de scheidingslijn in het ontwerp.
- **Formulier:** titel verplicht (niet enkel spaties), notities optioneel en over meerdere regels.
  Knop pas actief als het formulier geldig is, plus een annuleerknop. Gemaakt met Signal Forms (stabiel sinds Angular 22).
- **`task-form` geeft enkel titel en notities door**, geen id en geen volledige `TaskItem`. Zo werkt het voor toevoegen én bewerken.
  `task-panel` onthoudt of het formulier open staat en welke taak bewerkt wordt. Na het opslaan sluit het formulier.
- **Bewerken:** inline, met een potloodknop rechts in de rij (minstens 2rem groot). De rij wordt dan vervangen door hetzelfde `task-form` als bij toevoegen,
  ingevuld, met opslaan, annuleren en verwijderen. Eén rij tegelijk; Escape annuleert. Het formulier om toe te voegen mag tegelijk open staan.
- **Bewerkformulier zo compact mogelijk:** velden naast elkaar in dezelfde kolommen als de rijen, zonder zichtbare labels, want de kolomtitels staan erboven (wel `aria-label`).
  Daaronder een prullenbak links, Cancel en Save rechts. Een voltooide taak blijft groen tijdens het bewerken. Verwijderen kan enkel via het bewerken, niet rechtstreeks in de rij.
- **`progress-bar` krijgt enkel twee getallen:** `completed` en `total`, en berekent zelf het percentage. Het tellen zelf gebeurt in `AppStateService`.
  Bij een lege lijst toont `task-panel` de balk niet, want er valt nog niets te voltooien.
- **Tijd voor de countdown:** `AppStateService` krijgt een readonly `now`-signal dat bij elke tik wordt bijgewerkt. Zo blijft er één ticker.

### CSS-afspraken
- **De naam eindigt op wat het is:** `-button`, `-container`, `-header`, `-list`, ... Een toestand begint met `is-`, zoals `is-completed`.
- **Met streepjes** (`add-task-button`), zoals de css-variabelen.
- **Alles van één element bij elkaar:** eerst de basis, dan `:hover`, `:focus`, `:disabled` en de toestanden. Verder dezelfde volgorde als in de HTML.
- **Geen losse `button`** als selector, want een component kan later meerdere knoppen krijgen.
- **Een gedeelde css-variabele enkel voor waarden die bij elkaar horen**, dus als iets scheef komt te staan wanneer je er maar één aanpast.
  Bv. de padding van de sidebar en de positie van het gouden streepje, of de padding van de links en de titel erboven.
  Dezelfde waarde op meerdere plaatsen is op zich geen reden: `1.25rem` die toevallig vaker voorkomt, blijft gewoon `1.25rem`.
  Gebruikt één component de variabele, dan staat ze op `:host`; gebruiken meerdere componenten ze, dan in `styles.css`.

### Klaar
- CSS-variabelen met uitleg waar het ontwerp ze gebruikt, `page-header` en `card`.
- `task-panel` met `task-row`: taken tonen, togglen en sorteren.
- Bovenkant van `task-panel`: titel, kolomtitels en live countdown tot de volgende reset.
- Taken toevoegen met `task-form`: titel verplicht, notities over meerdere regels.
- Taken bewerken en verwijderen, met hetzelfde `task-form` in de rij.
- Tekst bij een lege lijst: "Add a task with the button below.", pas als `isLoaded` true is en het formulier dicht is.
- `progress-bar` in `task-panel`, met tests voor het percentage. Verborgen bij een lege lijst.
- Tests voor toevoegen, bewerken en verwijderen in `AppStateService`, en voor de titel in `task-form`.
- `tasks-page` met een route per categorie en `/overview`. Lege en onbekende URL's gaan naar `/overview`.
- Responsive grid in `tasks-page`: vier lijsten naast elkaar of alles onder elkaar. Nagekeken, ook op gsm-breedte.
- Sidebar: header met versienummer, links met iconen en tellers, en inklappen op smalle schermen. Met tests voor de tellers en voor de routes van de links.
- Een terug geopende taak gaat achteraan, met tests. Ook een test voor de volgorde in `task-panel`.
- Countdown vanaf 24 uur toont altijd dagen, uren en minuten, ook als die 0 zijn (`2d 0h 5m`), met tests.
- Rollings: elke voltooide taak toont haar eigen countdown, op een eigen rij rechtsonder in `task-row`, met tests.
- `page-header`: de subtitel gaat onder de titel zodra hij er niet naast past, zonder vaste breedte. Hij begint gelijk met de titel.
- Eigen favicon: de gouden cirkel met de R uit de sidebar, als SVG.

### Volgorde (wat nog moet gebeuren)
Momenteel niets.

### Volgende stap
Nog niet gekozen.

## Later te doen (niet nodig voor de MVP)
- **To-do-lijst voor de RuneScape-journey:** de volgende stappen bijhouden die de gebruiker in het spel wil doen. Dat staat nu door elkaar in Notepad.
  Eerste van een paar persoonlijke features. Nog uit te werken.
- **Not-found-pagina:** een onbekende URL gaat nu automatisch naar `/overview` (route `**`). Toon in de plaats een verzorgde pagina die zegt dat
  de pagina niet bestaat, met een knop terug naar de homepage. De sidebar blijft zichtbaar, zodat je ook daar een andere pagina kunt kiezen.
- **Dubbele titel op een pagina met één lijst:** op `/dailies` staat "Dailies" in de `page-header` én in het paneel. Voorlopig blijft dat zo,
  want in de overview is de titel per paneel nodig. Later beslissen: zo laten, de titel in het paneel weglaten bij één lijst,
  of daar een algemene titel zoals "Tasks" tonen.
- **Foutafhandeling in `AppStateService`:** fouten van `load()` en `save()` worden nog niet opgevangen.
  - Faalt `load()`, dan blijft `isLoaded` voor altijd `false` en toont de UI niets.
  - Faalt `save()`, dan toont de UI de wijziging wel, maar is ze na een refresh weg.
  - Ten laatste op te lossen bij fase 2, want API-calls falen veel vaker dan localStorage.
- **Foutmeldingen in de UI:** toon een melding aan de gebruiker (bv. een toast of banner) als laden of opslaan mislukt,
  of als een wijziging genegeerd wordt omdat de state nog niet geladen is. Nu komt dat hoogstens in de console, en daar kijkt een gewone gebruiker niet.
