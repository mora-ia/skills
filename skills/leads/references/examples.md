# Leads examples

## Attention summary

**User:** Quantos leads precisam de atenção hoje?

1. `mora.core.leads_summary`.
2. Answer with the numbers from the result only.
3. Offer: "Quer que eu liste os nomes?" → `mora.core.leads_list` with `overdue: true`.

## Ambiguous stage change

**User:** Mova o João para visita.

1. `mora.core.leads_list` with `q: "João"` → 2 matches.
2. Ask: "Encontrei João Lima (Novo) e João Prado (Em contato). Qual deles?"
3. `mora.core.pipelines_list` → stage `visit` ("Visita").
4. Confirm: "Vou mover João Lima de *Novo* para *Visita*. Confirma?"
5. On yes: `mora.core.lead_update` with `stage: "visit"` and a new `idempotencyKey`.
6. Report from the result; offer to schedule the visit (`visits` skill).

## Create without duplicating

**User:** Cadastra a Paula, 11 98888-7777, interessada no apê da Rua Harmonia.

1. `mora.core.properties_list` with `q: "Harmonia"` → one listing.
2. `mora.core.lead_create` with name, phone, `propertyId`, new `idempotencyKey`.
3. Result `lead_already_exists` → "Já existe um lead com esse telefone: Paula Mendes (Proposta). Quer que eu atualize esse lead em vez de criar outro?"

## Log a call

**User:** Registra que liguei pra Marina e ela quer visitar sábado.

1. Resolve Marina with `mora.core.leads_list`.
2. `mora.core.attendance_create` with `channel: "call"`, `body: "Ligação: quer visitar no sábado."`.
3. Offer to schedule the visit (`visits` skill).
