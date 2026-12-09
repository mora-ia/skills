# Properties tools

Canonical ids. The live MCP schema is authoritative; when it differs from this file, follow the schema. Lists take `limit` (1–20, default 10) and an opaque `cursor`. Money is in whole reais.

## Read

| Tool | Params |
| --- | --- |
| `mora.core.properties_list` | `q`, `kind` (`apartment`, `house`, `penthouse`, `commercial`, `land`, `warehouse`, `rural`), `purpose` (`sale`, `rent`, `daily`, `season`), `situation` (`ready`, `plan`, `building`), `city`, `state` (UF), `district`, `available`, `furnished`, `condominium`, `roomsMin`/`roomsMax`, `priceMin`/`priceMax`, `areaMin`/`areaMax`, `developmentId`, `sort`, `direction` |
| `mora.core.property_get` | `propertyId` → compact listing (cover + photo count) and `revision` |
| `mora.core.developments_list` | `q`, `shape` (`vertical`, `horizontal`, `planned`), `purpose`, `city`, `sort`, `direction`; returns price ranges |
| `mora.core.development_get` | `developmentId` → details and unit list |

## Write

| Tool | Notes |
| --- | --- |
| `mora.core.property_update` | `propertyId`, `expectedRevision`, and quick fields `title`, `description`, `notes`, `situation`, `available`, `price`, `rentalPrice`, `promotional`, `promo`, or a partial `bodyJson`. Omitted fields are kept; empty `description`/`notes` clears. Stale revision → `property_revision_conflict`, nothing saved. |
| `mora.core.property_photo_from_url` | `propertyId`, `imageUrl` (public https; JPEG/PNG/WebP ≤10 MiB). The server downloads it and applies the watermark. |
| `mora.core.property_enrich_places` | `propertyId`. Uses the saved address. Soft-fails with `places_not_configured` / `places_unavailable` (listing untouched). Development units are skipped (inherited). |
| `mora.core.property_import_approve` | `bodyJson`, `sourceUrl` or `externalRef` → `approvalToken`. Run only after the user approves the listing body. |
| `mora.core.property_upsert` | Create: `bodyJson` (identical to the approved one), `approvalToken`, `sourceUrl`/`externalRef`. Update: `propertyId` + `bodyJson`. Deduplicates by external reference. |
| `mora.core.development_upsert` | `bodyJson`; with `developmentId` it replaces the whole record (PUT). Does not create units. |
