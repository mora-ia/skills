# Price changes and dependent adjustments

A price never lives in one place only. When it changes, every text and value derived from it must change in the same save, and the public link must stay the same.

## Contents

- 1. Read everything first
- 2. Find every dependent value
- 3. Build the change plan
- 4. Confirm
- 5. Save in one call
- 6. Verify
- 7. Report
- After the save: related records

## 1. Read everything first

1. `mora.core.property_get` → note `revision`, `price`, `rentalPrice`, `promotional`, `promo`, `description`, and, when present, `publicUrl`, `seoTitle`, `seoDescription`, `h1Tag`, `highlights`, `payment`, `condoFee`, `propertyTax`.
2. If the listing is a unit (`developmentId` set), also `mora.core.development_get` → note the current price range.
3. If the result does not include the SEO texts, tell the user that you can only review the texts you can see (title and description), and suggest checking the Google texts in the Mora app.

## 2. Find every dependent value

Go through this list for each price that changes (sale, rent, daily, season):

| Where | What to look for | What to do |
| --- | --- | --- |
| Promotional price | Promotion on and new price ≤ current promotional price | Ask: keep the promotion with a new value, or end it. Never leave the promotional price at or above the price. |
| Title | The old value in any form ("R$ 890 mil", "890.000", "890k") | Replace with the new value in the same style |
| Description | Old value, "a partir de", price per m², discounts ("de R$ X por R$ Y") | Replace the value; recompute price per m² = price ÷ private area (or total area), rounded to whole reais |
| Google title and text | Old value | Replace, keep within 60 and 160 characters |
| Main page title | Old value | Replace |
| Highlight text | Old value or "baixou", "oportunidade" | Replace; adjust the wording only if the user agrees |
| Payment conditions | Amounts derived from the price (down payment, installments) | Recompute only when the text gives a percentage; otherwise ask the user for the new amounts. Never invent financing terms. |
| Keywords | Price terms (rare) | Remove price terms; keywords should not carry prices |
| Public link | Anything | **Never touch.** The link stays as it is even when the title changes. |

Do not change texts that do not mention the price.

## 3. Build the change plan

Present one table in plain words:

| O que muda | Antes | Depois |
| --- | --- | --- |
| Preço de venda | R$ 890.000 | R$ 850.000 |
| Descrição (trecho) | "…por R$ 890.000, R$ 9.889/m²…" | "…por R$ 850.000, R$ 9.444/m²…" |
| Texto do Google | "…a partir de R$ 890 mil…" | "…a partir de R$ 850 mil…" |

Then list what stays the same and why ("O link do anúncio continua o mesmo.").

## 4. Confirm

Ask for an explicit yes to the whole table: "Posso aplicar essas mudanças?" If the user edits any line, rebuild the table and confirm again.

## 5. Save in one call

`mora.core.property_update` with `expectedRevision`, a new `idempotencyKey`, the new `price` / `rentalPrice` / `promotional` / `promo` as parameters, and the dependent texts in `bodyJson` (for example `{"seoTitle": "…", "seoDescription": "…", "highlights": "…", "payment": "…"}`). Title and description can go as parameters. Never include `slug`.

One call keeps the listing consistent: there is never a moment where the price is new and the texts are old.

## 6. Verify

1. Read the listing again with `mora.core.property_get`.
2. Check each planned value.
3. Compare the public link with the one from step 1. If it changed, tell the user immediately: "O preço foi atualizado, mas o link do anúncio mudou. Recomendo pedir ao suporte da Mora para restaurar o link antigo." Do not try to fix it yourself.

## 7. Report

"Pronto! O apartamento da Rua Harmonia agora está por R$ 850.000. Também atualizei a descrição e o texto que aparece no Google. O link continua o mesmo: https://…"

## After the save: related records

Offer, without doing it automatically:

- **Development text**: for a unit, the development's range updates by itself, but a presentation text that cites prices does not. Point it out; it is edited in the Mora app.
- **Interested leads**: leads linked to this listing keep the value they were created with. Offer to list them (`mora.core.leads_list` with `propertyId`) so the broker can decide whether to update or contact them (leads skill).
- **Meta ads**: active campaigns may cite the old price; suggest reviewing them in Meta.
