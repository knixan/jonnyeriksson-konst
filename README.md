# Jonny Eriksson — Konst & Prints

Webbutik för konstnär Jonny Eriksson (Hallsberg). Kunder kan bläddra bland originalkonstverk och prints, lägga i varukorg och betala med kort (Stripe) eller Swish (manuell betalning). Sidans texter (hero, om konstnären, kontaktuppgifter) redigeras av kunden själv i Sanity Studio. Produkter, kategorier, ordrar och frakt hanteras i ett eget adminpanel.

## Teknikstack

| Del                                                    | Teknik                                            |
| ------------------------------------------------------ | ------------------------------------------------- |
| Ramverk                                                | Next.js 16 (App Router)                           |
| UI                                                     | React 19, Tailwind CSS 4, shadcn/ui (base-ui)     |
| Innehåll (hero, om konstnären, kontakt)                | Sanity CMS                                        |
| Produkter, kategorier, ordrar, frakt                   | PostgreSQL + Prisma ORM                           |
| Admin-inloggning                                       | better-auth (e-post/lösenord, glömt/byt lösenord) |
| Betalning                                              | Stripe Checkout + manuell Swish                   |
| Bilduppladdning                                        | UploadThing                                       |
| Formulär                                               | React Hook Form + Zod                             |
| E-post (kontakt, orderbekräftelse, återställ lösenord) | nodemailer (SMTP)                                 |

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

Starta appen (`npm run dev`) och öppna `/studio`. Skapa dokumentet **Webbplatsinställningar** (hero-rubrik, om konstnären, telefonnummer, Swish-nummer, Instagram, konst.se-länk, sidfotstext).

### 4. Starta

```bash
npm run dev
```

- Butik: [http://localhost:3000](http://localhost:3000)
- Sanity Studio: [http://localhost:3000/studio](http://localhost:3000/studio)
- Adminpanel: [http://localhost:3000/admin](http://localhost:3000/admin) — glömt lösenordet? `/admin/glomt-losenord` skickar en återställningslänk (kräver SMTP). Inloggad admin kan byta lösenord under Inställningar (`/admin/installningar`)

## Projektstruktur

```
src/app/(storefront)/    Butiken — startsida, produkter, kundvagn, kassa, orderbekräftelse
src/app/admin/(protected) Adminpanel (inloggningsskyddad) — produkter (med sök), kategorier, ordrar, frakt, inställningar
src/app/admin/            Publika auth-sidor utanför (protected) — login, glömt lösenord, återställ lösenord
src/app/studio/           Sanity Studio (inbäddad)
src/app/api/              Stripe-webhook, UploadThing, better-auth
src/proxy.ts              Route-skydd — kräver inloggad session för /admin/* (utom login/glömt/återställ lösenord)
src/components/           UI-komponenter, indelade per område (shop, cart, admin, home, layout, ui)
src/sanity/               Sanity-schema, GROQ-frågor, klient
src/lib/                  Prisma-klient, Stripe, mailer (nodemailer), formattering, produktfrågor
prisma/schema.prisma      Datamodell för produkter, varianter, kategorier, ordrar, frakt
```

## Betalning

- **Kort**: Stripe Checkout (hosted), priset hämtas direkt från produktens variant i databasen vid köptillfället — inga produkter/priser behöver skapas i Stripe Dashboard. Webhook på `/api/stripe/webhook` markerar ordern som betald och skickar en orderbekräftelse till kunden (nodemailer).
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
