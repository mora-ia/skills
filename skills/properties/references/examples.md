# Properties examples

Replies to the user are in plain Portuguese, with no technical terms.

## Price change with dependent texts

**User:** Baixa o apê da Rua Harmonia para 850 mil.

1. `mora.core.properties_list` with `q: "Harmonia"` → one match.
2. `mora.core.property_get` → R$ 890.000, private area 90 m², `revision: 14`, description cites "R$ 890.000 (R$ 9.889/m²)", Google text cites "R$ 890 mil", link `https://imobiliaria.example/imovel/apartamento-harmonia-0123`.
3. Plan and confirm:

> Vou fazer estas mudanças no apartamento da Rua Harmonia:
>
> | O que muda | Antes | Depois |
> | --- | --- | --- |
> | Preço de venda | R$ 890.000 | R$ 850.000 |
> | Descrição (trecho) | R$ 890.000 (R$ 9.889/m²) | R$ 850.000 (R$ 9.444/m²) |
> | Texto do Google | …por R$ 890 mil… | …por R$ 850 mil… |
>
> O link do anúncio continua o mesmo. Posso aplicar?

4. On yes: one `mora.core.property_update` with `price: 850000`, `description`, `bodyJson` with the new `seoDescription`, `expectedRevision: 14`, new `idempotencyKey`.
5. Re-read; values match; link unchanged.
6. Reply:

> Pronto! O apartamento da Rua Harmonia agora está por R$ 850.000, e a descrição e o texto do Google foram atualizados. Link do anúncio: https://imobiliaria.example/imovel/apartamento-harmonia-0123
>
> Há 3 clientes interessados nesse imóvel. Quer que eu liste para você avisá-los?

## Price below the promotional price

Listing at R$ 500.000 with promotion R$ 480.000; user asks for R$ 470.000.

> Esse imóvel está em promoção por R$ 480.000. Com o novo preço de R$ 470.000, a promoção deixaria de fazer sentido. Prefere encerrar a promoção ou definir um novo preço promocional abaixo de R$ 470.000?

## Unit address

**User:** O endereço da unidade 101 do Residencial Aurora está errado.

> A unidade 101 usa o endereço do Residencial Aurora, que vale para todas as 24 unidades. A correção precisa ser feita no cadastro do empreendimento, no app da Mora, e vai atualizar todas as unidades de uma vez.

## Taking a listing off the site

**User:** Vendemos a casa da Rua das Flores.

> Vou marcar a casa da Rua das Flores como vendida. Ela sai do site e o link deixa de mostrar o anúncio. Confirma?

On yes: `mora.core.property_update` with `bodyJson` `{"status": "sold"}` and `expectedRevision`. Reply: "Feito! A casa foi marcada como vendida e não aparece mais no site."

## New unit

**User:** Cadastra a unidade 302 do Residencial Aurora, 2 quartos, 65 m², R$ 520 mil.

1. `mora.core.developments_list` with `q: "Aurora"` → `mora.core.development_get` → unit 302 not in use.
2. Confirm: "Vou cadastrar a unidade 302 do Residencial Aurora. Ela usa o endereço e a construtora do empreendimento. Está certo?"
3. Collect the missing steps (bathrooms, parking, texts), confirm the final review.
4. `mora.core.property_import_approve` → `mora.core.property_upsert` with the same body and `externalRef: "manual-…"`.
5. Reply with the summary and the public link.

## Photo soft-fail

`mora.core.property_photo_from_url` fails → "Não consegui salvar a foto agora. Quer que eu tente de novo?" Never say it was added.

## Comparison link

User: "Monta um comparativo dos imóveis 1009, 5201 e 1496 para eu mandar ao cliente."

Read the three listings, take their codes and the site address from the public link, then reply:

> Aqui está o comparativo da casa da Rua das Flores, do apartamento da Rua Harmonia e da cobertura do Residencial Aurora: https://imobiliaria.example/compare?imoveis=1009%2C5201%2C1496
