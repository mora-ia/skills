# Properties examples

## Search

**User:** Quais apartamentos de 3 quartos em Pinheiros até 1 milhão?

1. `mora.core.properties_list` with `kind: "apartment"`, `district: "Pinheiros"`, `roomsMin: 3`, `priceMax: 1000000`.
2. Table of the returned rows only. If none match, say so and offer to widen the search.

## Price change with conditional save

**User:** Atualize o preço do apê da Rua Harmonia para 850 mil.

1. `mora.core.properties_list` with `q: "Harmonia"` → one match.
2. `mora.core.property_get` → price R$ 890.000, `revision: 14`.
3. Confirm: "Vou alterar o preço de R$ 890.000 para R$ 850.000. Confirma?"
4. On yes: `mora.core.property_update` with `price: 850000`, `expectedRevision: 14`, new `idempotencyKey`.
5. `property_revision_conflict` → re-read, tell the user what changed in the meantime, confirm again.

## Photo

**User:** Adicione esta foto ao imóvel: https://example.com/foto.jpg

1. `mora.core.property_photo_from_url`.
2. On failure: "Não consegui salvar a foto agora. Quer que eu tente de novo?" Do not say it was added.

## Import from a portal

**User:** Importa este anúncio: https://portal.example/imovel/123 (user pasted the listing details)

1. Build the listing body only from what the user provided. Show title, price, address, rooms, area.
2. User approves → `mora.core.property_import_approve` with that `bodyJson` and `sourceUrl`.
3. `mora.core.property_upsert` with the same `bodyJson`, the `approvalToken`, and `sourceUrl`.
