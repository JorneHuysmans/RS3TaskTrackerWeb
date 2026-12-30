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
- Antwoord in het Nederlands.

## Dataopslag & hosting (beslist)
- Alle opslag loopt via een abstracte `StorageService`, net zoals `JsonAppStateStore` achter een interface in de WPF-app.
  Geen enkele component spreekt localStorage rechtstreeks aan.
- **MVP:** localStorage, plus export/import van een JSON-bestand in hetzelfde formaat als `appstate.json` van de WPF-app.
  Dat dient als backup en om bestaande WPF-data te importeren.
- **Fase 2:** één Docker-container met de Angular-build en een kleine ASP.NET Core API. Die bewaart de data als JSON of SQLite
  op een volume op schijf. De container start automatisch (`restart: unless-stopped`) en is bereikbaar via `http://rs3.localhost`.
  Optioneel delen web en WPF dezelfde `appstate.json`, zolang ze niet tegelijk open staan.
- **Later, optioneel:** dezelfde container naar een server of de cloud verhuizen, voor gebruik op andere toestellen.
- **Waarom:** met alleen localStorage is alles weg als de browserdata gewist wordt of de pc geformatteerd wordt.

## UI-plan takenlijsten (MVP)
Gebaseerd op versie A (Sidebar) van het layout-ontwerp. Begin met Dailies; de andere categorieën hergebruiken dezelfde componenten.

### Componenten
```
app-page-header                 titel + optionele subtitel, komen van de route
router-outlet
└─ tasks-page                   toont de takenlijsten in een responsive grid
   └─ task-panel                één categorie; de enige die met AppStateService praat
      └─ card                   enkel het kader, inhoud via <ng-content>
         ├─ titel + countdown   bolletje + resterende tijd
         ├─ progress-bar        "3/6", balk en percentage
         ├─ kolomtitels         Task | Notes (gewone HTML in task-panel)
         ├─ task-row            één taak: tonen, togglen, bewerken
         └─ "+ Add task"        opent onderaan task-form
```
- **Plaats:** `card`, `progress-bar` en `countdown` in `shared/`, want ze weten niets van taken.
  `tasks-page`, `task-panel`, `task-row` en `task-form` in `features/tasks/`.
- **Dataflow:** alleen `task-panel` gebruikt `AppStateService`. De componenten eronder krijgen data via `input()` en melden acties via `output()`.

### Beslist
- **Routes bepalen de pagina's.** Elke route in `app.routes.ts` heeft in `data` de titel, subtitel en categorieën. `tasks-page` toont een paneel per categorie.
  Een nieuwe pagina is dus enkel een extra route. De homepage (lege URL) wordt de overview met alle lijsten.
- **Op brede schermen scrollen enkel de taken** in de kaart; titel, progress-bar en kolomtitels blijven staan. Op een gsm scrollt de hele pagina (`.page-content`).
- **`card` is een los kader**, geen `section`: zo is hij ook bruikbaar zonder titel. `task-panel` bepaalt zelf de titel en de semantiek.
- **Geen checkbox.** Klikken op de rij togglet de taak; een voltooide rij is groen. Het klikbare deel is een echte `<button>` met `aria-pressed`,
  zodat toetsenbord en schermlezer ook werken.
- **Geen drag & drop.** Volgorde zoals in de WPF-app: open taken eerst, voltooide onderaan, gesorteerd op `lastCompletedAt`.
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
  ingevuld, met opslaan, annuleren en verwijderen. Eén rij tegelijk; Escape annuleert.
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

### Niet vergeten
- Lege lijst (melding, en 0% in plaats van delen door 0) en de toestand zolang `isLoaded` nog `false` is.
- Enkel de taken laten scrollen op brede schermen (zie Beslist) is nog niet gemaakt; nu scrollt de hele pagina. Bekijken bij het responsive grid.
  Daarna op gsm nakijken of het formulier na "+ Add task" volledig in beeld komt, want daar blijft de hele pagina scrollen.
- Rollings: geen gedeelde countdown bovenaan, wel een countdown per voltooide taak (`nextTaskReset`).
- Countdown-formatter overnemen van `CountdownFormatter.cs`, met tests.
- In het ontwerp resetten weeklies op maandag en ontbreken rollings. De regels in dit bestand gelden, niet die in het ontwerp.

### Klaar
- CSS-variabelen met uitleg waar het ontwerp ze gebruikt, `page-header` en `card`.
- `task-panel` met `task-row`: taken tonen, togglen en sorteren.
- Bovenkant van `task-panel`: titel, kolomtitels en live countdown tot de volgende reset.
- Taken toevoegen met `task-form`: titel verplicht, notities over meerdere regels.
- `tasks-page` met de route `/dailies`. Lege en onbekende URL's gaan voorlopig ook naar `/dailies`.

### Volgorde (wat nog moet gebeuren)
1. Bewerken en verwijderen.
2. `progress-bar`, en de countdown per taak bij rollings.
3. Routes voor weeklies, monthlies, rollings en de overview, met het responsive grid in `tasks-page`. De lege URL gaat dan naar de overview.
4. Sidebar met links naar de pagina's (nu nog leeg). Pas nuttig als de routes van stap 3 er zijn.
5. Afwerking: tekst bij een lege lijst (`@empty` in `task-panel`), pas tonen als `isLoaded` true is.
   Geparkeerd tot taken verwijderd kunnen worden, want dan is een lege lijst makkelijk te testen.
   Tekst: "No tasks yet. Add a task with the button below."

## Later te doen (niet nodig voor de MVP)
- **Sortering van de lijst wanneer een task 'incomplete' toggled:** In de WPF app worden taken die incomplete worden getoggled toch als laatse positie van de niet completed taken gezet,
dit is een consistente manier of het de juiste is laten we achterwegen maar in de web app springen ze nu de ene keer helemaal naar voor dan naar het midden, ... all of over the place.
Dit is minder consistent en oogt minder ja rustgevend ofzo. alleszins dit moet nog verandert worden.
- **Not-found-pagina:** een onbekende URL gaat nu automatisch naar `/dailies` (route `**`). Toon in de plaats een verzorgde pagina die zegt dat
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
