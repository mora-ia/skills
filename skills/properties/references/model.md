# How Mora organizes listings

## Contents

- The three kinds of record
- What a unit inherits
- Parent and child developments
- Where to make each change
- Decision guide
- Checks before linking a unit

## The three kinds of record

| Record | What it is | Has a price? | Has its own address? |
| --- | --- | --- | --- |
| Empreendimento (development) | A place: building, condominium, planned neighborhood | No. Shows the range of its units ("a partir de") | Yes |
| Unidade (unit) | A listing inside a development, identified by its unit number | Yes | No, inherits from the development |
| Imóvel avulso (standalone) | A listing with no development | Yes | Yes |

A development is not the "em condomínio" flag (`condominium`). A house in a gated community can be standalone with `condominium: true`, or a unit of a development that represents the community. Ask the user which one they mean.

## What a unit inherits

From its development: address (street, number, district, city, state, ZIP code), map location, builder, and nearby places. Refreshing nearby places on a unit is skipped for this reason.

Never inherited: price, rent, fees, rooms, bathrooms, parking spots, areas, floor, sun position, title, description, SEO texts, photos, availability.

Consequences:

- To fix a unit's address, fix the development; all its units change together. Warn the user that this affects every unit and confirm.
- To change a unit's price, change the unit; the development's range updates by itself.
- A development's text that cites prices ("a partir de R$ …") does **not** update by itself. Point it out after price changes.

## Parent and child developments

- One level only: a parent can have children; a child cannot have children; a development is either a parent or a child, never both.
- A child keeps its own street (e.g. a building on an inner street of a planned neighborhood).
- The parent's builder does **not** pass to the units of a child.
- Vertical developments carry the incorporation registry; horizontal and planned ones carry the land registry. This is not the unit's occupancy certificate (habite-se).

## Where to make each change

| Change | Make it on | Tool |
| --- | --- | --- |
| Price, rent, promotional price, fees | The unit or standalone listing | `mora.core.property_update` |
| Rooms, areas, floor, finishes, description, SEO | The unit or standalone listing | `mora.core.property_update` |
| Address, location, builder, common areas, stage of construction | The development | Mora app (updates through MCP would erase data today) |
| Address of a standalone listing | The listing | `mora.core.property_update` |
| Move a unit to another development, or make it standalone | The unit | `mora.core.property_update` (critical: changes address and builder) |
| New unit | New listing with the development and unit number | [new-listing.md](new-listing.md) |
| New development | New development | `mora.core.development_upsert` without an id |

## Decision guide

When the user asks to register or change something:

1. Is it a place shared by several listings (building, condominium, planned neighborhood)? → development.
2. Is it one sellable or rentable item inside that place? → unit of that development.
3. Is it a single item with its own address? → standalone listing.
4. Unsure? Ask: "Esse imóvel fica dentro de um empreendimento que já está cadastrado na Mora?" and search `developments_list` with the name the user gives.

## Checks before linking a unit

1. The development exists (`development_get`) and its address is right.
2. The unit number is only the number (1–40 characters, e.g. `101`, `Casa 12`), not the address.
3. No other listing of that development already uses that unit number (check the units list from `development_get`).
4. Confirm with the user that the listing will take the development's address and builder.
