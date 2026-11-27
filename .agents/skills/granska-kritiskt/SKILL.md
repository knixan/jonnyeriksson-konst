---
name: granska-kritiskt
description: 'Steg 6 i arbetsflödet: granska en ändring kritiskt på fyra axlar: A pengar, frakt och lager (räknar kassan rätt, kan ett originalverk säljas två gånger?), B säkerhet och kunddata (admin-session, validering, Stripe-webhook, personuppgifter, fel som läcker), C UI/UX, text och språk (mobil, tema, kontrast, sv/en), D befintlig data och databas (gamla ordrar, migreringar, Sanity). Graderar fynd P0–P3 och prövar varje fynd innan rättning. Use after $granska-mot-planen, or when the user asks to review critically. Triggers on "granska kritiskt", "kritisk granskning", "red team", "är det här rätt", "$granska-kritiskt". Not a general bug hunt: that is /review.'
---

# Granska kritiskt

`$granska-mot-planen` frågar "gjorde vi det vi sa?". Det här steget frågar "är det vi sa
**rätt**, för kunden, för konstnären och för pengarna?". En plan kan vara uppfylld och
frakten ändå fel.

## 1. Vad granskas

Jobbet sker på `main` och användaren committar själv. Diffen är därför:

- argumentet om det finns (`HEAD~3`, en commit, `#12`: commits med `#12` i meddelandet),
- annars det som inte är committat: `git status --short` och `git diff HEAD`. Nya filer
  syns inte i `git diff`, läs dem direkt.

Läs planfilen om det finns en. Kör bara de axlar diffen rör:

| Axel                              | Rörs när diffen har …                                                                                                |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **A. Pengar, frakt och lager**    | `kassa/actions.ts`, `api/stripe/webhook`, `order-stock.ts`, `format.ts`, frakt, varianter, priser, kundvagnen        |
| **B. Säkerhet och kunddata**      | `actions.ts`, `/api`, `auth.ts`, `require-session.ts`, `proxy.ts`, admin, uppladdning, mejl, `rate-limit.ts`, ordrar |
| **C. UI/UX, text och språk**      | `.tsx`, `globals.css`, `src/i18n/locales/`, Sanity-schema, mejltexter, notiser                                       |
| **D. Befintlig data och databas** | `prisma/schema.prisma`, migreringar, seed, Sanity-schema, något som sparas eller läses från sparad data              |

## 2. Axlarna, vad som granskas och mot vad

**A. Pengar, frakt och lager, mot `AGENTS.md` § Domänregler**

- Räkna ett exempel för hand i öre (en print med ram och ett originalverk med olika
  fraktklasser, under och över gränsen för fri frakt) och jämför med vad koden ger i
  kundvagnen, i kassan, i Stripe-sessionen, i ordern och i mejlet.
- Priset kommer från databasen, aldrig från klienten. Allt räknas i heltal öre.
- Kan två samtidiga köp av samma originalverk båda lyckas? Reserveras det i samma
  transaktion som ordern? Frigörs det när betalningen inte blir av, men aldrig för en
  betald order?
- Är kassan fortfarande idempotent (dubbelklick, omförsök)? Tål webhooken dubbla
  leveranser utan två bekräftelser?

**B. Säkerhet och kunddata, mot `AGENTS.md` § Domänregler och § Gör så här**

- Varje admin-action: `requireSession()` först, zod `safeParse`, sedan Prisma,
  `revalidatePath`. Varje admin-sida kontrollerar sessionen, inte bara layouten.
- Butikens actions: zod på allt, rate limit där det kan missbrukas, inga id:n som ger
  åtkomst till någon annans order (orderbekräftelsesidan!).
- Webhooken verifierar signaturen och är den enda som markerar en order som betald.
- Kunddata (namn, e-post, telefon, adress) loggas inte och lämnas inte ut. Inget
  `err.message` från Prisma, Stripe eller SMTP till klienten.
- Nya miljövariabler i README. Inga hemligheter i `NEXT_PUBLIC_`.
- Osäker på ett API (better-auth, Stripe, Prisma, Next)? Slå upp i dokumentationen,
  gissa inte.

**C. UI/UX, text och språk, mot `AGENTS.md` § Gör så här och § Flerspråkighet**

- Komponenter i `src/components/<område>/`, inte i `src/app/`. Base UI, ingen `asChild`.
- Bara färgtokens från temat, inga hexkoder eller Tailwinds standardfärger. Kontrasten
  räknad där färger bytts.
- Varje ny text finns i både `sv` och `en`, ingen hårdkodad text i butiken. Produkter och
  Sanity-fält visas med `localized`/`localizedField` och faller tillbaka på svenska.
- Mobil först: tryckytor, 320 px utan sidscroll.
- Texter: korta, säger vad kunden gör nu. Inga tankstreck mitt i meningar.
- Skärmbilderna från `$granska-i-appen` är underlaget: titta på dem igen med de här
  frågorna.

**D. Befintlig data och databas, mot `AGENTS.md` § Databas**

- Öppna en order som sparades **före** ändringen. Visas den likadant i admin?
- Migreringen: raderar eller döper den om något? Nya kolumner nullable eller med default?
  Säg till användaren om data försvinner. `migrate reset` aldrig utan uttryckligt ja.
- Ordrar är ögonblicksbilder: ändras eller raderas en produkt, ändras inte gamla ordrar.
- Sanity-schemat: försvinner ett fält som konstnären redan fyllt i?
- Vem mer läser samma fält? Sök efter fältnamnet i `src/` (sidor, actions, mejl, webhook).

## 3. Underagenter, bara när diffen är stor

Är diffen stor (många filer, flera axlar) kan en underagent (`default` i Codex) ta en
axel. Högst tre samtidigt. Ge den bara: diffkommandot, planfilens sökväg, axelns frågor
ovan och raden "Granska bara, ändra inga filer, starta inga skills eller agenter."
Starta varje granskare med egen kontext där verktyget stöder det. Ge den aldrig din egen sammanfattning av arbetet.

## 4. Gradera, och pröva varje fynd

- **P0** fel belopp, ett originalverk som kan säljas två gånger, en order som blir betald
  utan betalning, läckt kunddata, admin-kontroll saknas
- **P1** något som inte går att göra (köpa, spara i admin), en sparning som inte syns efter
  omladdning, ett ordermejl som uteblir
- **P2** synligt fel som kunden märker (text, saknad översättning, layout på telefon,
  kontrast)
- **P3** kantfall, kosmetik, förbättring

Ett fynd är **bekräftat** först när du reproducerat det och hittat varför. Avvisar du ett
fynd: säg mekanismen som gör att det fungerar, inte bara att det fungerade där du tittade.
Behövs ett beslut som bara användaren kan ta: lägg det under "Frågor".

## Ut

```
## Granska kritiskt, <axlarna som kördes>
P0/P1/P2/P3 per fynd: vad · var (fil:rad eller skärmbild) · regel (AGENTS.md §) · bekräftat ja/nej
Avvisade: <fynd>, <varför det inte håller>
Frågor: <beslut som behövs från användaren>
Inte granskat: <axel>, <varför>
```

Rätta bekräftade P0 till P2. P0 och P1 reproduceras före rättningen och provas igen
efter. Sedan steg 6 i `$arbetsflode`.

Den här skillen ska vara lika kort om ett år.
