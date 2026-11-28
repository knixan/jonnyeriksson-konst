# Plan för #1–#3: reservationer, Stripe-sessioner och stabila varianter

Läge: steg 4 av 6 blockerat (devservern startar men `/sv` och `/en` kräver saknad `NEXT_PUBLIC_SANITY_DATASET`). Nästa: användaren konfigurerar devmiljön och säger till när appen kan provas.

## Kortversion

Admin kan avbryta en obetald Stripe-order utan att kunden kan betala den efteråt, och ett originalverk kan bara frigöras av den order som faktiskt reserverade det.

1. `prisma/schema.prisma`, migration: lägg till reservationsägare på originalvarianter.
2. `src/app/[lng]/(storefront)/kassa/actions.ts`: skapa och reservera atomärt med orderägare.
3. `src/lib/order-stock.ts`, admin-actions och webhook: frigör endast rätt reservation.
4. `src/app/admin/(protected)/produkter/actions.ts`: uppdatera varianter på stabila id:n och bevara använda varianter.
5. Stripe: stäng session före avbrott; sena betalningar markeras och loggas utan ny lagerreservation.

Senare: kort #4–#6, produktionskonto, riktiga Stripe-testköp, utgångstider och städning av gamla PENDING-ordrar.

Inte: riktig återbetalning via API, eftersom återbetalning görs manuellt i Stripe Dashboard enligt domänreglerna.

## Beslut och beteende

- `ProductVariant.reservedOrderId` blir nullable och pekar på ordern som håller en reservation. Original får högst en aktiv reservation; prints använder inte fältet.
- Checkout skapar order och reserverar original i samma transaktion. Reservationen kräver både `inStock: true` och tom `reservedOrderId`.
- Frigöring låser bara reservationer där `reservedOrderId` är den aktuella ordern och tömmer ägaren atomärt.
- En obetald order med Stripe-session får inte raderas. Admin stänger sessionen först och markerar ordern avbruten. Order utan Stripe-session kan raderas efter att reservationen frigjorts.
- Webhooken avbryter inte en redan betald order. En sen betalning på avbruten order får synas som betald, loggas server-side och lämnar ordern avbruten för manuell hantering.
- Produktuppdatering behåller variant-id:n, skapar nya varianter utan id och tar bara bort varianter som saknar orderrader och aktiv reservation. Lagerstatus för reserverat/sålt original skrivs inte över av formuläret.

## Risker och kontroller

- **Dubbelförsäljning:** frigöring och reservation använder samma reservationsägare i villkoret; en senare order kan inte få sitt lager påslaget av en tidigare order.
- **Sen Stripe-betalning:** sessionen stängs före avbrott. Stripe dokumenterar att en session efter expire inte kan slutföras; om ett oväntat betalt event ändå kommer markeras det inte som en ny reservation och loggas för admin.
- **Radering:** order med `stripeSessionId` bevaras så att en sen betalning inte blir en betalning utan order.
- **Gamla ordrar:** `OrderItem.variantId` ändras inte av produktredigering. Befintliga reservationer behöver en säker backfill i migrationen; oklara konflikter får inte automatiskt frigöra lager.
- **Produktformulär:** id:n från formuläret verifieras mot samma produkt. Oanvända borttagna varianter raderas, medan orderhistorik och reservationer bevaras.
- **Öre:** inget prisflöde ändras. Exempel: ett original på 12 500 öre reserveras som `inStock=false`; när samma order avbryts blir det `inStock=true`, men om en annan order redan äger reservationen påverkas det inte.

## Befintlig data och migration

Migrationen lägger bara till ett nullable-fält och en indexerad relation; inga orderrader, produkter eller Sanity-dokument raderas. Befintliga pending-originalreservationer kopplas bara när databasen entydigt kan identifiera ordern. Ambivalenta rader lämnas orörda och ska inte frigöras automatiskt.

## Säkerhet och kunddata

Alla berörda server actions behåller sessionskontroll. Pris, lager och orderstatus avgörs av databasen. Stripe-fel och interna fel läcker inte till kunden; sena betalningar loggas utan kunduppgifter i loggtexten.

## Språk och UI

Ingen ny butikstext behövs. Adminfel och eventuella toastmeddelanden skrivs på svenska. Dev/testkonto och Stripe CLI används när miljön är konfigurerad; produktionskonto ingår inte i denna ändring.

## Verifiering

- `npm run format:check`, `npm run typecheck`, `npm run lint`.
- Prisma-migrering med `prisma_migrate_dev` om schemat ändras.
- Handräkning av två samtidiga köp, dubbel frigöring och produktredigering.
- Kodkontroll av adminavbrott, Stripe-expire och webhook-race. Appprov kräver dev-`.env`; utan den redovisas steg 4 som blockerat.
