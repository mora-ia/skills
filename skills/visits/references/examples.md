# Visits examples

## Schedule

**User:** Agende visita amanhã às 15h para a Ana no apê da Rua Harmonia.

1. `mora.core.leads_list` with `q: "Ana"` → Ana Souza (one match).
2. `mora.core.properties_list` with `q: "Harmonia"` → one match.
3. No timezone comes from Mora: use horário de Brasília (UTC−03:00). "Amanhã" = qui, 10/12.
4. `mora.core.visits_list` for that day, `status: "scheduled"` → none for Ana.
5. Confirm: "Agendar visita de Ana Souza ao Apto Rua Harmonia em qui, 10/12 às 15h. Confirma?"
6. On yes: `mora.core.visit_create` with `scheduledAt: "2026-12-10T15:00:00-03:00"` and a new `idempotencyKey`. Report from the result.

## Reschedule instead of duplicate

**User:** Marca a visita da Ana para sexta às 10h.

1. `mora.core.visits_list` → Ana's visit on qui, 10/12 15h.
2. Confirm: "Remarcar a visita de qui, 10/12 15h para sex, 11/12 10h?"
3. On yes: `mora.core.visit_update` with the new `scheduledAt`. Do not create a second visit.

## Mark as done

**User:** A visita da Ana aconteceu.

`mora.core.visit_update` with `status: "done"`. Offer to log notes with `mora.core.attendance_create` (leads skill).
