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