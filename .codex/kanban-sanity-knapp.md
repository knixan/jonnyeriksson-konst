# Problem

Sanity Studio finns redan i projektet, men adminpanelen saknar en tydlig väg dit. Det gör det onödigt svårt att ändra hero, presentationstext, kontakt, sidfot och andra redaktionella texter.

# Scenario

Som administratör vill jag från adminpanelen kunna öppna Sanity Studio med ett klick, så att jag snabbt kan ändra butikens texter och redaktionella bilder utan att behöva känna till `/studio`-adressen.

# Förslag på lösning

- Lägg till en tydlig knapp eller navigationslänk med texten `Redigera sidinnehåll` i adminpanelens navigation eller översikt.
- Länken ska öppna den befintliga Sanity Studio-sidan på `/studio`.
- Knappen ska bara visas för inloggade administratörer.
- Lägg gärna till en kort förklaring att produkter, priser, lager och ordrar fortfarande ändras i adminpanelen.
- Använd befintliga temaklasser och följ adminpanelens mobilanpassning.

# Klart när

- En inloggad admin ser och kan använda länken från adminpanelen.
- En utloggad användare kan inte använda adminpanelen för att nå funktionen.
- Länken öppnar den befintliga Studio-sidan utan att skapa en ny innehållslösning.
- Texten är tydlig på svenska och fungerar på mobil.
- `npm run format:check`, `npm run typecheck` och `npm run lint` går igenom.
