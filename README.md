# Jonny Eriksson — Konst & Prints

Webbutik för konstnär Jonny Eriksson (Hallsberg), på svenska och engelska (`/sv`, `/en`). Kunder kan bläddra bland originalkonstverk och prints, lägga i varukorg och betala med kort (Stripe) eller Swish (manuell betalning). Sidans texter (hero, om konstnären, sidfot) redigeras av kunden själv i Sanity Studio — med en svensk och en engelsk version av varje textfält. Produkter, kategorier, ordrar och frakt hanteras i ett eget adminpanel.

## Teknikstack

| Del                                                    | Teknik                                                                                      |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Ramverk                                                | Next.js 16 (App Router)                                                                     |
| UI                                                     | React 19, Tailwind CSS 4, shadcn/ui (base-ui)                                               |
| Flerspråkighet                                         | i18next + react-i18next — svenska/engelska, URL:er prefixade `/sv/...` / `/en/...`          |
| Innehåll (hero, om konstnären, kontakt)                | Sanity CMS — tvåspråkiga textfält (sv/en) på varje översättningsbart fält                   |
| Produkter, kategorier, ordrar, frakt                   | PostgreSQL + Prisma ORM — produkter/kategorier har ett svenskt fält + ett valfritt engelskt |
| Admin-inloggning                                       | better-auth (e-post/lösenord, glömt/byt lösenord)                                           |
| Betalning                                              | Stripe Checkout + manuell Swish                                                             |
| Bilduppladdning                                        | UploadThing                                                                                 |
| Formulär                                               | React Hook Form + Zod                                                                       |
| E-post (kontakt, orderbekräftelse, återställ lösenord) | nodemailer (SMTP)                                                                           |

## Kom igång

```bash
npm install
```

### 1. Miljövariabler

Kopiera `.env.example` till `.env` och fyll i värdena:

```bash
cp .env.example .env
```

| Variabel                                                                             | Används till                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                                       | Postgres-anslutning                                                                                                                                                                                                                                         |
| `BETTER_AUTH_SECRET` / `BETTER_AUTH_URL`                                             | Admin-autentisering (inloggning, glömt/byt lösenord)                                                                                                                                                                                                        |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS`                                | E-postutskick via nodemailer — kontaktformulär, orderbekräftelser, återställ lösenord. Gmail kräver ett [app-lösenord](https://myaccount.google.com/apppasswords), inte det vanliga lösenordet. Utan dessa visas vänliga felmeddelanden istället för krasch |
| `CONTACT_EMAIL_TO`                                                                   | Vart kontaktformuläret skickas (faller tillbaka på en hårdkodad adress om tom)                                                                                                                                                                              |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` / `NEXT_PUBLIC_SANITY_DATASET`                       | Sanity-projekt                                                                                                                                                                                                                                              |
| `SANITY_API_READ_TOKEN`                                                              | Läs-token för Live Content API — skapas i [manage.sanity.io](https://manage.sanity.io) under API → Tokens                                                                                                                                                   |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Kortbetalning i kassan — utan dessa visas ett meddelande om att välja Swish istället. Se [Betalning](#betalning) för hur webhooken testas lokalt                                                                                                            |
| `UPLOADTHING_TOKEN`                                                                  | Bilduppladdning i adminpanelen                                                                                                                                                                                                                              |
| `NEXT_PUBLIC_SITE_URL`                                                               | Bas-URL för Stripe-redirects, lösenordsåterställningslänkar m.m.                                                                                                                                                                                            |

### 2. Databas

```bash
npx prisma migrate dev   # skapar tabeller
npx prisma db seed       # exempeldata: kategorier, produkter, fraktinställning
npx tsx scripts/create-admin.ts   # skapar adminkonto (skriver ut e-post/lösenord i terminalen)
```

### 3. Sanity Studio

Starta appen (`npm run dev`) och öppna `/studio`. Skapa dokumentet **Webbplatsinställningar** — hero, om konstnären och sidfotstext har varsitt fält för svenska och engelska (redigeras sida vid sida i samma dokument). Kontaktuppgifter (telefon, e-post, Swish-nummer, Instagram, konst.se-länk) är gemensamma för båda språken.

### 4. Starta

```bash
npm run dev
```

- Butik: [http://localhost:3000](http://localhost:3000) — omdirigerar automatiskt till `/sv` eller `/en` baserat på cookie/webbläsarspråk
- Sanity Studio: [http://localhost:3000/studio](http://localhost:3000/studio)
- Adminpanel: [http://localhost:3000/admin](http://localhost:3000/admin) — glömt lösenordet? `/admin/glomt-losenord` skickar en återställningslänk (kräver SMTP). Inloggad admin kan byta lösenord under Inställningar (`/admin/installningar`)

## Flerspråkighet (i18n)

Butiken finns på svenska (`/sv/...`) och engelska (`/en/...`). Adminpanelen (`/admin`) och Sanity Studio (`/studio`) är bara på svenska — inget språkval där.

- **Statisk UI-text** (knappar, menyer, felmeddelanden): `src/i18n/locales/{sv,en}/*.json`, ett namespace per sidtyp (`common`, `home`, `shop`, `cart`, `checkout`, `contact`). Serverkomponenter använder `await getT(lng, "namespace")`, klientkomponenter `useTranslation("namespace")` (språket kommer från `I18nProvider` i `src/app/[lng]/layout.tsx`, behöver inte skickas med).
- **Produkter/kategorier**: adminformuläret har ett valfritt "(engelska)"-fält bredvid namn/beskrivning. Tomt fält faller tillbaka på det svenska värdet i butiken — inget kräver ifyllnad för att fungera.
- **Sanity-innehåll**: hero, om konstnären och sidfot har `sv`/`en`-underfält i Studio. Kontaktuppgifter är gemensamma.
- **Språkväljaren** i navbaren sätter en cookie (`i18next`) och navigerar till samma sida på andra språket.

## Projektstruktur

```
src/app/[lng]/(storefront)/  Butiken per språk — startsida, produkter, kundvagn, kassa, orderbekräftelse
src/app/admin/(protected)     Adminpanel (inloggningsskyddad) — produkter (med sök), kategorier, ordrar, frakt, inställningar
src/app/admin/                Publika auth-sidor utanför (protected) — login, glömt lösenord, återställ lösenord
src/app/studio/                Sanity Studio (inbäddad)
src/app/api/                   Stripe-webhook, UploadThing, better-auth
src/proxy.ts                   Route-skydd (/admin/*) + språkdetektering/redirect (/{lng}/*) i samma fil
src/i18n/                      Inställningar, översättningsfiler (sv/en), server-/klienthjälpare
src/components/                UI-komponenter, indelade per område (shop, cart, admin, home, layout, ui)
src/sanity/                    Sanity-schema (tvåspråkiga fält), GROQ-frågor, klient
src/lib/                       Prisma-klient, Stripe, mailer (nodemailer), lokalisering, formattering, produktfrågor
prisma/schema.prisma           Datamodell för produkter (+nameEn/descriptionEn), kategorier (+nameEn), varianter, ordrar, frakt
```

## Betalning

- **Kort**: Stripe Checkout (hosted), priset hämtas direkt från produktens variant i databasen vid köptillfället — inga produkter/priser behöver skapas i Stripe Dashboard. Begränsat till kortbetalning (`payment_method_types: ["card"]`) så inga fördröjda betalmetoder kan markera en order som betald i förtid. Varje kassaförsök har en idempotency-nyckel som förhindrar dubbla ordrar/betalningar vid dubbelklick eller nätverksretries. Webhook på `/api/stripe/webhook` markerar ordern som betald (atomärt, tål dubbla webhook-leveranser) och skickar en orderbekräftelse till kunden (nodemailer, med återförsök).
- **Swish**: Ingen Swish Handel-integration. Kunden ser ett Swish-nummer (från Sanity) och ordernumret att ange som meddelande, betalar manuellt, och admin markerar ordern som betald under Beställningar i adminpanelen.

### Testa Stripe-betalning lokalt

Webhooken (`checkout.session.completed`) når inte `localhost` utifrån, så för att testa ett fullständigt köp lokalt behövs [Stripe CLI](https://docs.stripe.com/stripe-cli):

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Klistra in `whsec_...`-värdet kommandot skriver ut som `STRIPE_WEBHOOK_SECRET` i `.env` (det byts ut varje gång kommandot startas om) och starta om `npm run dev`. Genomför sedan ett köp i kassan med Stripes testkort:

```
Kortnummer:    4242 4242 4242 4242
Utgångsdatum:  valfritt framtida datum
CVC/postnr:    valfria siffror
```

## Scripts

```bash
npm run dev      # utvecklingsserver
npm run build    # produktionsbygge
npm run start    # kör produktionsbygge
npm run lint     # ESLint
npx tsc --noEmit # typkontroll
```
