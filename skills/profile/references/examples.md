# Profile examples

## Remaining credits

**User:** Quantos créditos de IA eu ainda tenho?

1. `mora.core.quota_get`.
2. "Você tem 120 créditos restantes neste mês (renova em 01/01) e 40 no pacote." Use only the values returned.

## Open invoices

**User:** Tenho alguma fatura em aberto?

1. `mora.core.billing_get`.
2. Table of pending/overdue invoices with amount, due date, and the payment link from the result. If none, say so.
3. `forbidden` → "Seu usuário não tem acesso ao financeiro (finance.view). Um administrador pode liberar."

## Permission denied

Another skill got `forbidden` on `mora.core.meta_campaign_create`.

1. `mora.core.profile_get` → `agency.manage` is not in the effective permissions.
2. "Seu usuário não tem permissão para criar campanhas (agency.manage). Um administrador da imobiliária pode liberar."
