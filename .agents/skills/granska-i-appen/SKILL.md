---
name: granska-i-appen
description: 'Steg 4 i arbetsflödet: prova en ändring i den riktiga appen. Starta npm run dev, klicka flödet som en kund (på /sv och /en) eller logga in som admin, ta och ÖPPNA skärmbilder av varje läge (telefon/dator, 320 px), läs konsolen och jämför det som syns med det som sparats. Use after building and before $granska-mot-planen, and again after fixes that show in the UI. Triggers on "prova i appen", "testa hur det blev", "ta skärmbilder", "visuell QA", "granska i UI", "$granska-i-appen".'
---

# Granska i appen

Typkontroll och lint räknar ingen layout och klickar inte som en kund. Att något
**sparades** säger inget om vad som **syns**. Det här steget fångar det.

## 1. Starta

- Kolla först om en dev-server redan går (`http://localhost:3000`). Next tillåter en
  dev-server per mapp; en andra `npm run dev` stannar och visar adressen till den som går.
- Annars: `npm run dev` i en pågående terminalsession. Första sidan kompileras kallt, ladda den en
  gång innan du mäter.
- Öppna `http://localhost:3000`, inte `127.0.0.1`: kakorna och `BETTER_AUTH_URL` gäller
  värdnamnet.
- Databasen kan innehålla riktiga ordrar. Kör aldrig `prisma migrate reset` eller raderar
  data för att få fram ett läge. Behövs data: skapa den via adminpanelen eller fråga.

## 2. Kom in

- **Butiken** (`/sv`, `/en`, produkter, kundvagn, kontakt): ingen inloggning.
- **Kassan:** betala bara med Stripes testkort (`4242 4242 4242 4242`) och bara om
  `STRIPE_SECRET_KEY` är en testnyckel (`sk_test_`). Är det en live-nyckel: stanna och
  säg till. För att ordern ska bli betald lokalt måste `stripe listen` gå (se README);
  går den inte, säg att betalningssteget inte kunde provas.
- **Kontaktformuläret och ordermejl** skickar riktiga mejl via SMTP. Skicka inte utan att
  användaren sagt ja, och aldrig till någon annan än användaren själv.
- **Admin** (`/admin`): be användaren om ett testkonto första gången (eller att köra
  `npx tsx scripts/create-admin.ts`). Skriv aldrig lösenordet i repot, i en skärmbild
  eller i chatten igen.
- **Sanity Studio** (`/studio`): ändra inte publicerat innehåll – det är konstnärens texter.
- Går det inte att logga in: säg det, och granska det som går att nå. Skriv vilka lägen
  du inte kunde se.

## 3. Verktyg och skärmbilder

- Använd det webbläsarverktyg som Codex-sessionen har tillgång till för att klicka, läsa konsol, nätverk och DOM samt ta skärmbilder. Saknas webbläsaråtkomst, redovisa vilka lägen som återstår och håll steget öppet.
- Lägg egna skript och skärmbilder i en tillfällig katalog, aldrig i repot.
- **Gissa inte en etikett, slå upp den** i komponenten under `src/components/<område>/`
  eller i `src/i18n/locales/{sv,en}/`.

## 4. Vad du provar, som en kund, inte som koden

Gå flödet från början med riktiga klick:

- **Båda språken:** samma sida på `/sv` och `/en`. Ingen nyckel som syns rå
  (`checkout.errors.x`), ingen svensk text på den engelska sidan. Språkväljaren behåller
  sidan.
- **Varje läge:** tomt (tom kundvagn, kategori utan produkter), fyllt, laddning, fel.
  Telefon (390 px) och dator. Smalaste skärmen (320 px): mät
  `document.documentElement.scrollWidth > clientWidth`.
- **Mobil först:** stora tryckytor, bilderna syns ordentligt, inget hamnar utanför skärmen.
- **Pengar:** stämmer pris, frakt (dyraste fraktklassen, gratis över gränsen) och
  totalsumma i kundvagnen, i kassan, hos Stripe, i ordern i admin och i mejlet?
- **Lager:** ett originalverk som köpts eller reserverats syns som slutsålt och går inte
  att lägga i kassan igen. Avbryts ordern blir det köpbart igen.
- **Det sparade mot det synliga:** spara i admin, ladda om sidan, öppna butiken. Står
  samma sak kvar, på båda språken?
- **Ångra:** gå det att ta bort ur kundvagnen, avbryta en order, avpublicera en produkt?
  Prova båda håll.
- **Behörighet:** öppna admin-sidan utloggad. Den ska inte nås, inte heller via direktlänk.
- **Texter:** inga tekniska fel ("Something went wrong", Prisma- eller Stripe-fel).
- **Konsolen:** läs `console` och `pageerror` under hela körningen. Nya varningar räknas
  (hydrering, nycklar, bilder).
- **Tillgänglighet** vid nytt UI: kontrast mot temat, etiketter på knappar med bara ikon,
  alt-text på produktbilder, fokus synligt med tangentbordet.

## 5. Öppna bilderna

Ta en skärmbild efter varje steg och **öppna den**. En bild som aldrig öppnats är ingen
granskning. Leta efter tomma rutor, text som bryts konstigt, saker som sticker ut, låg
kontrast, fel språk.

## Ut

- Skärmbilderna visade i chatten (Markdown-bild med full sökväg).
- En kort lista: **vad jag såg** · **vad som var fel** · **vad jag inte kunde prova** (och varför).
- **Prova själv**, högst sex rader, så att användaren ser det med egna ögon:

  ```
  Prova själv
  • Öppna http://localhost:3000/en/produkter på telefonen eller i smalt fönster
  • Lägg en print med ram i kundvagnen och gå till kassan
  • Rätt: <exakt vad som ska synas, t.ex. frakt 89 kr, totalt 1 289 kr>
  • Byt till svenska, kundvagnen ska stå kvar
  ```

- Fel du hittar rättas och provas om innan nästa steg. Steget är klart först när
  användaren sagt att det ser rätt ut.
