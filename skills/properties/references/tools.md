# Properties tools

Canonical ids. The live MCP schema is authoritative; when it differs from this file, follow the schema. Lists take `limit` (1–20, default 10) and an opaque `cursor`. Money is in whole reais.

## Read

| Tool | Params |
| --- | --- |
| `mora.core.properties_list` | `q`, `kind` (`apartment`, `house`, `penthouse`, `commercial`, `land`, `warehouse`, `rural`), `purpose` (`sale`, `rent`, `daily`, `season`), `situation` (`ready`, `plan`, `building`), `city`, `state` (UF), `district`, `available`, `furnished`, `condominium`, `roomsMin`/`roomsMax`, `priceMin`/`priceMax`, `areaMin`/`areaMax`, `developmentId`, `sort`, `direction` |
| `mora.core.property_get` | `propertyId` → listing summary and `revision` (plus `publicUrl` and SEO texts when the server includes them) |
| `mora.core.developments_list` | `q`, `shape` (`vertical`, `horizontal`, `planned`), `purpose`, `city`, `sort`, `direction`; returns `priceMin` / `priceMax` |
| `mora.core.development_get` | `developmentId` → details, `units` (id and title), price range |

## Write

| Tool | Use | Notes |
| --- | --- | --- |
| `mora.core.property_update` | Every change to an existing listing | `propertyId`, `expectedRevision`, `idempotencyKey`; quick fields `title`, `description`, `notes`, `situation`, `available`, `price`, `rentalPrice`, `promotional`, `promo`; anything else in a partial `bodyJson`. Omitted fields are kept. Stale revision → `property_revision_conflict`, nothing saved. |
| `mora.core.property_photo_from_url` | Add a photo | `propertyId`, `imageUrl` (public https; JPEG/PNG/WebP ≤10 MiB). Watermark applied by Mora. |
| `mora.core.property_enrich_places` | Nearby places | `propertyId`. Standalone listings only; units inherit from the development. Soft-fails with `places_not_configured` / `places_unavailable`. |
| `mora.core.property_import_approve` | Step 1 of a new listing | `bodyJson`, `sourceUrl` or `externalRef` → `approvalToken` (60 min). No idempotency key. |
| `mora.core.property_upsert` | Step 2 of a new listing | `bodyJson` identical to the approved one, `approvalToken`, `sourceUrl`/`externalRef`, `idempotencyKey`. **Do not pass `propertyId`**: the update path replaces the whole listing. |
| `mora.core.development_upsert` | New development | `bodyJson` without `developmentId`. **Do not pass `developmentId`**: it replaces the whole record and erases fields the summary does not show. |
