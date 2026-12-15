# New listing, step by step

Mora creates a listing from an approved draft: build the draft with the user, confirm it, get an approval token, then create. When collecting from scratch, go one block at a time and confirm each block before moving on; never ask for everything at once.

If the user already sent the information at once (loose text, photos, a PDF, or a link such as DWV or a portal), do not walk through the steps one by one: organize it first with [organize-input.md](organize-input.md), then ask only for what is missing or conflicting.

## Contents

- Step 0: where does it belong?
- Steps 1–7: collect and confirm
- Final review
- Create
- After creating

## Step 0: where does it belong?

Follow the decision guide in [model.md](model.md): unit of an existing development, standalone listing, or a new development first. For a unit, load the development with `mora.core.development_get` and check the unit number is free.

## Steps 1–7: collect and confirm

Ask only what is missing. After each step, repeat it back in plain words and ask "Está certo?".

| Step | Ask for | Required |
| --- | --- | --- |
| 1. Tipo e finalidade | Type; sale, rent, or both; situation (pronto, na planta, em construção) | Yes |
| 2. Endereço | Standalone: ZIP code, street, number, district, city, state, how the address shows on the site. Unit: development + unit number only. | Yes |
| 3. Características | Rooms, suites, bathrooms, parking, total and private area, floor, furnishing, sun, pet | Rooms, bathrooms, area |
| 4. Valores | Sale price and/or rent, condominium fee, IPTU, other fees, payment conditions, promotion | The price of each chosen purpose |
| 5. Comodidades | Items of the unit (varanda, ar-condicionado) and of the condominium (piscina, academia), every one stated, up to 40 each | No |
| 6. Textos e Google | Title, description, Google title and text, keywords: propose them following [seo.md](seo.md) and let the user edit | Title |
| 7. Gestão interna | Captor, responsible broker, exclusivity, keys, visit hours, commission, portals | No |

Rules while collecting:

- Values must come from the user or from a source they provided. Never fill gaps with estimates.
- Check limits as you go (see [fields.md](fields.md)): private area not above total area, promotional price below the price, unit number only.
- If the user pastes a portal ad or sends a link, extract only what it states, rewrite the texts, and show what is missing ([organize-input.md](organize-input.md)).

## Final review

Show the complete listing in plain words, grouped by the seven steps, and highlight:

- the price(s) and fees,
- the address (or "endereço do empreendimento X" for a unit),
- whether it goes on the site now or stays as a draft,
- the Google title and text.

Ask: "Posso cadastrar o imóvel assim?" Only an explicit yes continues.

## Create

1. Build the body with the confirmed values. Never include `slug`; Mora generates the link from the title.
2. `mora.core.property_import_approve` with `bodyJson` and `sourceUrl` (the link the data came from: portal ad, DWV, developer site), `externalRef` (the agency's own reference, up to 128 characters; if there is none, use a new unique reference such as `manual-` + a UUID), or both. With both, `externalRef` identifies the listing and the link is kept as its source; with only `sourceUrl`, the link identifies it. No idempotency key here. The token is valid for 60 minutes.
3. `mora.core.property_upsert` with the **same** `bodyJson`, the `approvalToken`, the same `sourceUrl` and/or `externalRef`, and a new `idempotencyKey`. No `propertyId`.
4. `property_import_exists`: this listing was already imported, and nothing was created or overwritten. Read the existing listing, show it to the user, and offer to update it with `mora.core.property_update` instead. Never create it again under a new reference just to get past this.
5. If the token expired or the body differs, repeat step 2 with the confirmed body. Do not change the body without confirming again.

## After creating

1. `mora.core.property_get` to read what was saved and check the main values.
2. Add the confirmed photos in the planned order, cover first (`mora.core.property_photo_from_url`, see [organize-input.md](organize-input.md)).
3. Report in plain words with the public link from `publicUrl` (or say it is a draft / off the site, so it has no public link yet), and any photo that was not saved.
4. Offer next steps: refresh nearby places for a standalone listing (`mora.core.property_enrich_places`), and review what the listing still lacks (the `missing` list, in plain words).
