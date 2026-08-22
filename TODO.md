# TODO

## Stripe: aktivera `checkout.session.expired`-eventet

Koden i [src/app/api/stripe/webhook/route.ts](src/app/api/stripe/webhook/route.ts) hanterar redan
`checkout.session.expired` (frigör originalverk som annars blir "slutsålda" permanent
vid obetald/övergiven kassa) — men Stripe måste konfigureras att faktiskt skicka det
eventet till webhook-endpointen. Detta görs manuellt i Stripe Dashboard, inte i koden.

- [ ] Logga in på [dashboard.stripe.com](https://dashboard.stripe.com)
- [ ] Gå till **Developers → Webhooks**
- [ ] Klicka på webhook-endpointen som pekar mot `/api/stripe/webhook`
- [ ] Klicka **"+ Add events"** och bocka i `checkout.session.expired`
- [ ] Spara
- [ ] Gör om samma sak i **både test mode och live mode** (separata webhook-listor)
- [ ] Testa: klicka **"Send test event"** → `checkout.session.expired` → verifiera `200`-svar i loggen

Inget behöver ändras i `.env` (`STRIPE_WEBHOOK_SECRET` m.m. är oförändrat) — bara vilka
event-typer endpointen prenumererar på.
