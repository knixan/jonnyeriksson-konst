---
name: kanban
description: 'Visa och uppdatera kanban-tavlan för Jonnys Konst (GitHub Project 27): vad som pågår, vad som är nästa kort, flytta kort mellan Backlog/Later/In progress/Done och skapa nya kort. Use when the user writes $kanban, "vad ska jag göra nu", "nästa kort", "uppdatera kanban", "flytta kortet", "skapa ett kort" or asks about the board/project.'
---

# $kanban – tavlan för Jonnys Konst

ID:n, kommandon och regler står i `AGENTS.md` § Kanban. Läs den delen först.

## Användning

| Användaren skriver        | Gör                                                                          |
| ------------------------- | ---------------------------------------------------------------------------- |
| `$kanban`                 | Visa tavlan (se nedan).                                                      |
| `$kanban nästa`           | Föreslå nästa kort att jobba på, med motivering.                             |
| `$kanban börja <sökord>`  | Flytta kortet till _In progress_, läs det och sammanfatta vad som ska göras. |
| `$kanban klar <sökord>`   | Flytta kortet till _Done_.                                                   |
| `$kanban nytt <titel>`    | Skapa en issue och lägg den i _Backlog_. Saknas `[Område]` – föreslå ett.    |
| `$kanban senare <sökord>` | Flytta kortet till _Later_.                                                  |
| `$kanban städa`           | Jämför _In progress_ med koden och föreslå vad som kan flyttas.              |

`<sökord>` är ett issuenummer (`12`, `#12`) eller matchas mot titeln (skiftlägesokänsligt). Matchar flera kort – fråga vilket.

## Visa tavlan

1. Hämta alla kort: `gh project item-list 27 --owner knixan --format json --limit 200`.
2. Visa kort och tydligt, i den här ordningen:
   - **In progress** – alla kort.
   - **Backlog** – grupperat per område (`[Kassa]`, `[Admin]` …), antal per område och titlarna. Prioritet (P0–P2) och storlek om de är satta.
   - **Later** – bara antal och titlar.
   - **Done** – bara antal.
3. Avsluta med ett förslag på nästa kort (se nedan) – en mening.

## Föreslå nästa kort

- Avsluta det som pågår först.
- Högst prioritet först (P0 → P1 → P2), sedan kort utan prioritet.
- Buggar och säkerhetskort som rör pengar, lager eller kunddata (`[Kassa]`, `[Betalning]`, `[Säkerhet]`) går före nya funktioner.
- Ett kort vars grund inte finns än får vänta. _Later_ föreslås inte.
- Föredra kort som är små nog för en session (XS–M). Är ett kort stort – föreslå att dela upp det i flera kort.

## Ändra kort

- Visa vad du tänker ändra innan du ändrar fler än ett kort i taget.
- Korten är issues: `id` (`PVTI_…`) används för status, `content.number` för `gh issue view/edit/comment`.
- Ett kort i listan som fortfarande är `DraftIssue` (inte gjort om till issue) – säg till användaren i stället för att ändra det.
- Nya kort hamnar inte i projektet av sig själva: kör `gh project item-add` och sätt status _Backlog_.
- Skriv långa bodies och kommentarer i en fil i en tillfällig katalog och använd `--body-file`.
- Bekräfta efteråt med en rad per kort: `#12 [Område] Titel: Backlog → In progress`.
