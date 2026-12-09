# Meta examples

## List campaigns

**User:** Quais campanhas eu tenho no Meta?

1. `mora.core.meta_campaigns_list`.
2. List name, status, and id. This tool has no metrics; for results, use `mora.core.reports_get` with `slice: "campaigns"` (reports skill).

## Create

**User:** Cria uma campanha para o apê da Rua Harmonia.

1. `mora.core.meta_campaigns_list` → connected; no campaign with that name.
2. Ask for the ad account if it is not known from a tool result: "Em qual conta de anúncios?"
3. Confirm: "Criar a campanha *Apto Rua Harmonia – Leads* (pausada) na conta escolhida. Confirma?"
4. On yes: `mora.core.meta_campaign_create` with `name`, `adAccountId`, new `idempotencyKey`.
5. "Campanha criada e pausada. Defina orçamento e público e ative no Gerenciador de Anúncios do Meta."

## Disconnected

The list says Meta is not linked → "Sua conta Meta não está conectada à Mora. Conecte em https://app.mora.mobi/connections/meta e me avise." Stop there.
