# Properties tools

Canonical ids. The live MCP schema is authoritative; when it differs from this file, follow the schema. Lists take `limit` (1–20, default 10) and an opaque `cursor`. Money is in whole reais.

## Read

| Tool | Params |
| --- | --- |
| `mora.core.properties_list` | `q`, `kind` (`apartment`, `house`, `penthouse`, `commercial`, `land`, `warehouse`, `rural`), `purpose` (`sale`, `rent`, `daily`, `season`), `situation` (`ready`, `plan`, `building`), `city`, `state` (UF), `district`, `available`, `furnished`, `condominium`, `roomsMin`/`roomsMax`, `priceMin`/`priceMax`, `areaMin`/`areaMax`, `developmentId`, `sort`, `direction` |
| `mora.core.property_get` | `propertyId` → listing summary and `revision` (plus `publicUrl` and SEO texts when the server includes them) |
| `mora.core.developments_list` | `q`, `shape` (`vertical`, `horizontal`, `planned`), `purpose`, `city`, `sort`, `direction`; returns `priceMin` / `priceMax` |
| `mora.core.development_get` | `developmentId` → details, `units` (id and title), price range |
| `mora.core.property_photos_list` | `propertyId` → photos in site order: id, position (1 = cover), whether it is the cover, room label (Fachada, Sala, Cozinha, Varanda, Quarto, Banheiro, Planta, Outro), url. No size or dimensions (Mora resizes to 2048 px on the longest side). |
| `mora.core.address_lookup` | `cep` (8 digits, with or without hyphen) → ZIP code, street, district, city, state. Street and district may be absent for a city-wide ZIP code. `postal_code_not_found` or `postal_code_unavailable` (temporary). |
| `mora.core.property_amenities_catalog` | No params → categories, items (id, Portuguese label, category, scope `unit`, `common`, or `both`), and the limits (40 each). |

## Write

| Tool | Use | Notes |
| --- | --- | --- |
| `mora.core.property_update` | Every change to an existing listing | `propertyId`, `expectedRevision`, `idempotencyKey`; quick fields `title`, `description`, `notes`, `situation`, `available`, `price`, `rentalPrice`, `promotional`, `promo`; anything else in a partial `bodyJson`. Omitted fields are kept. Stale revision → `property_revision_conflict`, nothing saved. |
| `mora.core.property_photo_from_url` | Add a photo | `propertyId`, `imageUrl` (public https; JPEG/PNG/WebP ≤10 MiB). Watermark applied by Mora. Photos keep the order they are added; the first one is the cover. |
| `mora.core.property_photo_upload` | Add a photo from a file | `propertyId`, `base64` (the file's content; a `data:image/…;base64,` prefix is accepted), `mimeType` (`image/jpeg`, `image/png`, `image/webp`), `idempotencyKey` (one per file). Up to 10 MiB. The photo goes to the end of the list; returns the photos. |
| `mora.core.property_photo_remove` | Remove one photo | `propertyId`, `photoId`, `expectedPosition` (the position read in `property_photos_list`), `idempotencyKey`. If the photo moved, `photo_position_changed` and nothing is removed. Returns the remaining photos. The only removal allowed through Mora MCP. |
| `mora.core.property_photos_reorder` | Change photo order or cover | `propertyId`, `photoIds` (**every** current photo, each once; the first is the cover), `idempotencyKey`. Read `property_photos_list` first. A list that misses, adds, or repeats a photo fails and changes nothing. Returns the new order. |
| `mora.core.property_enrich_places` | Nearby places | `propertyId`. Standalone listings only; units inherit from the development. Soft-fails with `places_not_configured` / `places_unavailable`. |
| `mora.core.property_import_approve` | Step 1 of a new listing | `bodyJson`, `sourceUrl` and/or `externalRef` (≤128; when both, `externalRef` is the identity) → `approvalToken` (60 min). No idempotency key. Already imported → `property_import_exists` with the existing listing. |
| `mora.core.property_upsert` | Step 2 of a new listing | `bodyJson` identical to the approved one, `approvalToken`, `sourceUrl`/`externalRef`, `idempotencyKey`. **Do not pass `propertyId`**: the update path replaces the whole listing. |
| `mora.core.development_upsert` | New development | `bodyJson` without `developmentId`. **Do not pass `developmentId`**: it replaces the whole record and erases fields the summary does not show. |
