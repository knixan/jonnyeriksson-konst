<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Regler för AI-agenter i det här repot

Skriv på **svenska**: kommentarer, adminpanelens texter, felmeddelanden, kanban-kort och commit-meddelanden. Butikens texter finns på svenska **och** engelska (se § Flerspråkighet). Variabel-, funktions- och komponentnamn är på engelska, URL:er på svenska (`/produkter`, `/kundvagn`, `/kassa`, `/admin/bestallningar`).

## Vad är Jonny Eriksson Konst?

En webbutik för konstnären Jonny Eriksson. Kunder bläddrar bland **originalverk** (finns i ett exemplar) och **prints** (varianter i storlek och med/utan ram), lägger i varukorgen och betalar med kort via **Stripe Checkout**. Butiken finns på svenska och engelska (`/sv`, `/en`). Konstnären redigerar sidans texter (hero, om konstnären, sidfot, kontakt) själv i **Sanity Studio**. Produkter, kategorier, ordrar och frakt hanteras i en egen **adminpanel** (bara svenska). Det finns inga kundkonton: kunden handlar som gäst, och de enda inloggade är admin.

| Del            | Teknik                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| Ramverk        | Next.js 16 (App Router, server components, server actions), React 19     |
| Databas        | PostgreSQL via Prisma 7 med driver adaptern `PrismaPg`                   |
| Innehåll       | Sanity 5 (`next-sanity`, Studio inbäddad på `/studio`)                   |
| Auth           | better-auth 1.6 (e-post/lösenord, bara admin)                            |
| Betalning      | Stripe Checkout (bara kort) + webhook                                    |
| Flerspråkighet | i18next + react-i18next, sv/en                                           |
| UI             | Tailwind v4, shadcn (bygger på **Base UI**), lucide, sonner (notiser)    |
| Formulär       | React Hook Form + zod 4                                                  |
| E-post         | nodemailer (SMTP): kontaktformulär, orderbekräftelse, återställ lösenord |
| Bilder         | UploadThing (produktbilder, bara admin laddar upp)                       |

### Struktur

```
src/app/[lng]/(storefront)/      butiken per språk: startsida, produkter, kundvagn, kassa, kontakt, tack
src/app/admin/(protected)/       adminpanelen: produkter, kategorier, beställningar, frakt, inställningar
src/app/admin/                   publika auth-sidor: login, glömt lösenord, återställ lösenord
src/app/studio/                  Sanity Studio
src/app/api/                     Stripe-webhook, UploadThing, better-auth
src/proxy.ts                     snabb omdirigering för /admin och språkval (Next 16 – ersätter middleware.ts)
src/components/ui/               shadcn-komponenter (läggs till med `npx shadcn@latest add`)
src/components/<område>/         egna komponenter per område (shop/, cart/, admin/, home/, layout/, shared/)
src/i18n/                        inställningar, översättningar (locales/{sv,en}/*.json), getT/useTranslation
src/sanity/                      Sanity-schema (tvåspråkiga fält), GROQ-frågor, klient
src/lib/                         prisma, auth, stripe, mailer, orderlogik, formatering, lokalisering
prisma/schema.prisma             schema, migreringar i prisma/migrations, seed i prisma/seed.ts
scripts/create-admin.ts          skapar ett adminkonto
```

### Gör så här

- **Server actions** ligger i en `actions.ts` bredvid sidan som använder dem (`kassa/actions.ts`, `admin/(protected)/produkter/actions.ts`) och börjar med `"use server"`. De gör i ordning: 1) i admin: `await requireSession()` från `@/lib/require-session`, 2) validera indata med zod (`safeParse`), 3) läs och skriv via Prisma, 4) `revalidatePath` för **alla språk** som påverkas (`for (const lng of languages)`), 5) returnera `{ error }` eller `redirect`.
- **Logik som används på fler än ett ställe** (orderlager, ordermejl, formatering, lokalisering) → `src/lib/`. Kopiera aldrig logik eller en gräns mellan två actions.
- **Läsningar** görs från server components. En läsning får aldrig skapa eller ändra något.
- **Komponenter ligger i `src/components/<område>/`**, inte i `src/app/`. I `src/app/` finns bara Next:s egna filer (`page.tsx`, `layout.tsx`, `route.ts` …), `actions.ts` och `globals.css`. Filnamn i kebab-case på engelska (`product-card.tsx` → `ProductCard`), som shadcn.
- **UI:** shadcn-komponenterna bygger på Base UI (`@base-ui/react`), inte Radix. Det finns ingen `asChild` – kolla komponentens kod i `src/components/ui/` och Base UI:s dokumentation. Klassnamn slås ihop med `cn` från `@/lib/utils`.
- **Färger kommer bara från temat** i `src/app/globals.css` (`bg-background`, `bg-cta hover:bg-cta-hover`, `bg-footer`, `text-muted-foreground` …) – aldrig hexkoder eller Tailwinds standardfärger i komponenter. Butiken har en fast varm palett och inget mörkt läge. Räkna kontrasten (WCAG AA) när du byter färger.
- **Mobil först.** Bygg för smal skärm först, med stora tryckytor. Produktbilderna är det viktigaste på sidan.
- **Importera Prisma** från `@/generated/prisma/client` – aldrig från `@prisma/client`.

## Flerspråkighet

- Butiken finns på `/sv/...` och `/en/...`. Adminpanelen och Studio är bara på svenska.
- **Statisk text** i butiken ligger i `src/i18n/locales/{sv,en}/*.json`, ett namespace per sidtyp. Lägg alltid till nyckeln i **båda** språken. Servern använder `await getT(lng, "namespace")`, klienten `useTranslation("namespace")`. Hårdkoda aldrig text i butikens komponenter.
- **Produkter och kategorier** har ett svenskt fält och ett valfritt `*En`-fält. Visa med `localized(lng, name, nameEn)` från `@/lib/localized` – tomt engelskt fält faller tillbaka på svenska.
- **Sanity-fält** lagras som `{ sv, en }` och visas med `localizedField(lng, field)`.
- Länkar i butiken behåller språket (`/${lng}/produkter`).

## Domänregler

- **Servern har sista ordet.** Klientvalidering och varukorgen i webbläsaren går att manipulera. Varje skrivning validerar med zod på servern.
- **Priset kommer alltid från databasen** vid köptillfället, aldrig från klienten. Varukorgen skickar bara `variantId` och antal.
- **Pengar är heltal i öre** (`priceOre`, `totalOre`). Räkna aldrig med flyttal eller kronor i logiken. Formatera bara vid visning (`@/lib/format`).
- **Frakt:** allt skickas i ett paket, så frakten är den dyraste fraktklassen bland varorna – inte summan. Över gränsen i `ShippingSettings` är frakten gratis. Samma uträkning i kassan och i fraktuppskattningen.
- **Originalverk finns i ett exemplar.** De reserveras (`inStock: false`) atomärt i samma transaktion som ordern skapas (`updateMany` med `where: { inStock: true }`). Betalas ordern inte (utgången session, misslyckad betalning, avbruten av admin) frigörs verket med `releaseOriginalStock`. Ändra aldrig det flödet utan att tänka på två samtidiga köp.
- **Kassan är idempotent.** Varje kassaförsök har en `idempotencyKey`; dubbelklick eller omförsök får aldrig skapa två ordrar eller två Stripe-sessioner.
- **Webhooken är sanningen om betalning.** Bara `/api/stripe/webhook` markerar en order som betald, atomärt (`where: { paymentStatus: { not: "PAID" } }`) så att dubbla leveranser inte skickar två bekräftelser. Signaturen verifieras alltid. En avbruten betald order markeras `REFUNDED` – själva återbetalningen görs i Stripe Dashboard.
- **En order är en ögonblicksbild.** `OrderItem` sparar produktnamn, variantetikett och pris vid köpet. Ändrade eller borttagna produkter får inte ändra gamla ordrar.
- **Admin:** varje action och varje admin-sida kontrollerar sessionen på servern, inte bara layouten eller `proxy.ts`. `proxy.ts` får bara göra snabba omdirigeringar.
- **Uppladdning:** bara inloggad admin får ladda upp (kontrolleras i `src/app/api/uploadthing/core.ts`).
- **Kunddata är personuppgifter.** Ordrar har namn, e-post, telefon och adress. De visas bara i adminpanelen, loggas aldrig och skickas aldrig till tredje part utöver Stripe och mejlet till kunden. Hämta med uttrycklig `select` där hela objektet inte behövs. Ny kunddata ska nämnas i integritetspolicyn och kunna raderas.
- **Fel läcker aldrig ut.** Svara med ett eget, begripligt fel (översatt i butiken). Skicka aldrig `err.message` från Prisma, Stripe eller SMTP till klienten.
- **Mejl får aldrig stoppa ett köp.** Ett misslyckat ordermejl loggas och försöks igen, men ordern står kvar.
- **Hemligheter** ligger bara i `.env` (gitignore). Nya miljövariabler läggs till i README:s tabell. Bara variabler med `NEXT_PUBLIC_` når klienten – lägg aldrig hemligheter där.

## Dokumentation – gissa inte

Versionerna är nyare än det du lärt dig. Slå upp i dokumentationen innan du använder ett API du är osäker på, och **alltid** när det gäller auth, betalning, databas eller säkerhet.

- **`llms.txt` är en innehållsförteckning.** Hämta den, hitta rätt sida och hämta bara den sidan (oftast finns en `.md`-version). Hämta aldrig `llms-full.txt`.
- **Kolla versionen.** Stämmer dokumentationen inte med tabellen – leta efter en versionerad sida eller säg till.

| Bibliotek     | Version | Dokumentation                                                     |
| ------------- | ------- | ----------------------------------------------------------------- |
| Next.js       | 16.3    | `node_modules/next/dist/docs/` (lokalt, exakt rätt version)       |
| better-auth   | 1.6     | https://better-auth.com/docs/llms.txt                             |
| Prisma        | 7.9     | https://www.prisma.io/docs/llms/orm-v7.txt (v7-sidor, **inte 8**) |
| Stripe        | 22      | https://docs.stripe.com/llms.txt                                  |
| Sanity        | 5       | https://www.sanity.io/docs (skillen `sanity-best-practices`)      |
| zod           | 4       | https://zod.dev/llms.txt                                          |
| shadcn/ui     | 4       | https://ui.shadcn.com/llms.txt                                    |
| Base UI       | 1       | https://base-ui.com/llms.txt                                      |
| Tailwind CSS  | 4       | https://tailwindcss.com/docs                                      |
| i18next       | 26      | https://www.i18next.com                                           |
| UploadThing   | 7       | https://docs.uploadthing.com                                      |
| React Hook F. | 7       | https://react-hook-form.com/docs                                  |

## Claude Code och Codex

- Båda läser den här filen. Claude Code läser in den via `CLAUDE.md` och använder skills, agenter och hookar under `.claude/`.
- Codex använder skills i `.agents/skills/`, granskarna i `.codex/agents/` och hookarna i `.codex/hooks.json`. Anropa skills med `$namn` i Codex och `/namn` i Claude Code.
- Starta `arbetsflode` för uppgifter som ändrar appen. `granska-mot-planen` startas uttryckligen av användaren och kör de namngivna granskarna enligt skillen.
- I en betrodd Codex-session, granska och godkänn projektets hookar via `/hooks` i CLI eller klientens hookinställningar där de finns. Då spärras shellkommandon för commit och push och filer formateras och lintas efter `apply_patch`. Kör Prettier och ESLint på berörda filer vid ändringar via shell eller när hooken är inaktiv.

## Kommandon

```bash
npm run dev                  # http://localhost:3000 (butik /sv, admin /admin, Studio /studio)
npm run typecheck
npm run lint                 # ESLint (eslint-config-next)
npm run format               # Prettier på hela repot
npm run format:check
npm run build

npx prisma generate          # generera Prisma-klienten (körs också vid npm install)
npx prisma migrate dev       # ny migrering
npx prisma db seed           # exempeldata
npx prisma studio
npx tsx scripts/create-admin.ts
stripe listen --forward-to localhost:3000/api/stripe/webhook   # webhook lokalt
```

## Klart betyder

1. `npm run format:check`, `npm run typecheck` och `npm run lint` går igenom. Formatera berörda filer med Prettier där hooken inte körts. Kör `npm run build` vid ändringar i konfig, beroenden eller routes.
2. Det finns inga automatiska tester än. Ändras kassan, frakten, lagret eller webhooken: räkna ett exempel för hand och prova köpet i appen med Stripes testkort.
3. Ändringar i UI: provat på båda språken och säg tydligt vad du **inte** har kunnat testa (t.ex. riktig betalning, mejl som skickas).
4. Kanban är uppdaterad (se nedan).
5. Du har skrivit ett commit-meddelande.

## Git

- **Committa och pusha aldrig.** Användaren committar själv. En hook stoppar `git commit` och `git push`.
- Avsluta med ett commit-meddelande på svenska: kort rubrik, tom rad, punktlista. Sist: `Co-Authored-By`-raden från systemet.
- Jobbet sker direkt på `main`.

## Databas

- Ett schema: `prisma/schema.prisma`. Prisma 7: klienten genereras till `src/generated/prisma` (gitignore) och importeras från `@/generated/prisma/client`.
- Better Auth-modellerna (`User`, `Session`, `Account`, `Verification`) följer better-auths schema. Ändra dem bara enligt dess dokumentation.
- **Databasen kan innehålla riktiga ordrar.** Migreringar ska bevara data: lägg till kolumner nullable eller med default, döp om/kopiera i stället för att droppa. Säg till när en ändring raderar data.
- `prisma migrate reset` och `prisma db push --force-reset` kräver alltid uttryckligt godkännande från användaren i ett nytt meddelande.
- Produkter som finns i ordrar raderas inte utan eftertanke – `OrderItem.variantId` blir `null`, men ögonblicksbilden står kvar. Föredra `status: DRAFT` för att dölja en produkt.

## Kanban

GitHub Project 27 (`knixan`, "Jonnys Konst"): https://github.com/users/knixan/projects/27. Repo `knixan/jonnyeriksson-konst`.

- Varje kort är en **issue** i repot som ligger i projektet. Titeln börjar med område i hakparentes: `[Setup]`, `[Butik]`, `[Kassa]`, `[Betalning]`, `[Frakt]`, `[Ordrar]`, `[Admin]`, `[Innehåll]` (Sanity), `[i18n]`, `[Mejl]`, `[Säkerhet]`, `[Databas]`, `[UI]` … Återanvänd ett befintligt område om det passar.
- **Börja en uppgift:** ber användaren dig jobba på ett kort – läs issuen (`gh issue view <nr>`) och flytta kortet till _In progress_.
- **När du blir klar:** flytta kortet till _Done_ om allt i det är gjort, annars låt det stå kvar och skriv en kommentar på issuen om vad som återstår. Skapa nya kort för det som blir kvar eller som du upptäcker (t.ex. buggar, säkerhetsluckor).
- **Commit-meddelandet** nämner issuen: `Closes #<nr>` om kortet är klart, annars `Del av #<nr>`. GitHub stänger issuen när användaren pushar till `main`.
- Skriv issuens body i en fil och använd `--body-file` (långa heredocs går sönder).
- Flytta inte kort, skapa inte kort och stäng inte issues utan att användaren har bett om kanban-uppdatering eller att det ingår i uppgiften. Säg vilka kort du har ändrat.
- `/kanban` i Claude Code och `$kanban` i Codex visar tavlan och hjälper till att flytta och skapa kort.

| Vad         | ID                                                                                                               |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| Projekt     | `PVT_kwHODHG13M4BtiEC`                                                                                           |
| Status-fält | `PVTSSF_lAHODHG13M4BtiECzhrrHa4` – Backlog `f75ad846`, Later `61e4505c`, In progress `47fc9ee4`, Done `98236657` |
| Prioritet   | `PVTSSF_lAHODHG13M4BtiECzhrrHbo` – P0 `79628723`, P1 `0a877460`, P2 `da944a9c`                                   |
| Storlek     | `PVTSSF_lAHODHG13M4BtiECzhrrHbs` – XS `6c6483d2`, S `f784b110`, M `7515a9f1`, L `817d0097`, XL `db339eb2`        |

```bash
# Lista korten (id = PVTI_… används för att byta status)
gh project item-list 27 --owner knixan --format json --limit 200

# Nytt kort (hamnar i Backlog)
gh issue create -R knixan/jonnyeriksson-konst --title "[Område] Titel" --body-file kort.md
gh project item-add 27 --owner knixan --url <issue-url> --format json --jq .id
gh project item-edit --project-id PVT_kwHODHG13M4BtiEC --id <item-id> \
  --field-id PVTSSF_lAHODHG13M4BtiECzhrrHa4 --single-select-option-id f75ad846
```

Nya issues läggs **inte** automatiskt till i projektet – kör alltid `gh project item-add`.
