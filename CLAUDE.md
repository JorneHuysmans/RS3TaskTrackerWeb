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
- Dataopslag is nog niet beslist.
- Ik wil iets bijleren, dus leg kort uit *waarom*, niet alleen *wat*.

## Samenwerken
- Ik stel eerst mijn idee of aanpak voor. Claude beoordeelt het:
  **oké / niet oké / goed met kleine aanpassingen**, met korte uitleg.
- Geen volledige stappenplannen of "doe dit, doe dat" tenzij ik erom vraag.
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

## Later te doen (niet nodig voor de MVP)
- **Foutafhandeling in `AppStateService`:** fouten van `load()` en `save()` worden nog niet opgevangen.
  - Faalt `load()`, dan blijft `isLoaded` voor altijd `false` en toont de UI niets.
  - Faalt `save()`, dan toont de UI de wijziging wel, maar is ze na een refresh weg.
  - Ten laatste op te lossen bij fase 2, want API-calls falen veel vaker dan localStorage.
- **Foutmeldingen in de UI:** toon een melding aan de gebruiker (bv. een toast of banner) als laden of opslaan mislukt,
  of als een wijziging genegeerd wordt omdat de state nog niet geladen is. Nu komt dat hoogstens in de console, en daar kijkt een gewone gebruiker niet.
