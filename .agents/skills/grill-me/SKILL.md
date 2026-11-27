---
name: grill-me
description: 'Grilla användaren om en plan, ett beslut, en idé eller ett kanban-kort tills ni förstår den på samma sätt. Use when the user says "grill" in any form ("grill me", "grilla mig", "$grill-me"), or brings a vague idea or feature without clear scope, behaviour, edge cases or a way to tell when it is done. Also step 2 in $arbetsflode. Not for a task that is already clearly specified.'
---

# Grill me

Fortsätt ställa frågor tills ni båda förstår planen på samma sätt. Skriv på svenska.

## Varje runda

1. Lista de öppna frågor du kan ställa nu, alltså de som inte hänger på ett svar du
   fortfarande väntar på. Ställ **högst 4 per runda**, först de vars svar öppnar eller
   stänger flest andra frågor. Resten väntar till nästa runda.
2. Varje fråga förklarar saken först: vad det är (en mening), hur det fungerar i butiken
   idag, ett konkret exempel (en kund som köper ett originalverk och en print, två som
   köper samma original samtidigt, en order som avbryts efter betalning) och
   alternativen. Använd aldrig ett filnamn eller en komponent som om användaren kände
   till den. Numrera och ge ditt förslag, formulerat så att "ja" godtar det:

   ❓ F1, <rubrik>: <frågan>

   ➡️ <föreslaget svar>

3. Vänta på svaren. Räkna ut vilka nya frågor svaren öppnat, och ställ nästa runda.

Slå upp fakta själv i koden, i `AGENTS.md`, i kanban-kortet (`gh issue view <nr>`) eller
i dokumentationen. Fråga bara användaren om **beslut**.

## Frågor som ofta glöms i den här appen

Ta med de som berör planen, hoppa över resten:

- **Mobilen:** hur ser det ut på en smal telefon?
- **Språken:** vad står det på engelska? Vem skriver översättningen, och vad visas om den
  saknas?
- **Tomt läge:** inga produkter i en kategori, tom kundvagn, ifyllt Sanity-fält saknas.
- **Pengar:** påverkas pris, frakt, fri frakt-gränsen eller totalsumman? Vad står i
  Stripe och i ordermejlet?
- **Lager:** vad händer med ett originalverk som är reserverat, sålt eller avbrutet?
- **Befintlig data:** vad händer med gamla ordrar och produkter som redan finns?
- **Vem gör vad:** ändras det i adminpanelen (produkter, ordrar) eller i Sanity Studio
  (konstnärens texter)?
- **Kunddata:** sparas ny information om kunden? Behövs den, och står den i
  integritetspolicyn?
- **Mejl:** ska kunden eller konstnären få ett mejl, och på vilket språk?

## Klart

Klart när inga öppna frågor finns kvar och inget antas utan att det sägs. Skriv då ner
vad ni kommit överens om under tre rubriker: **Det här gör vi** · **Det här gör vi inte**
· **Det här antar vi**. Högst 15 rader, så kort som möjligt. Finns en planfil: uppdatera
den och läs den från början till slut, en plan som ändrats i omgångar säger lätt emot
sig själv. Gör ingenting av planen förrän användaren bekräftat att ni är överens.
