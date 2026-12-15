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

## New listing from loose information or a DWV link

**User:** Cadastra esse: (link da DWV) — unidade 804, 3 dorms sendo 1 suíte, 2 vagas, 98m², R$ 1,15 mi. Fotos no link.

1. Open the link; it needs a login, so ask for the material:

> Não consigo abrir esse link da DWV daqui, porque ele pede acesso de corretor. Pode me mandar o PDF ou book do empreendimento, ou colar o texto e os links das fotos?

2. With the book: development "Residencial Vista Parque" is not in Mora → propose the development first (address split and standardized, ZIP code checked), then the unit.
3. Organize the sheet, mark conflicts and gaps, plan the photos, and ask once:

> Organizei a unidade 804 do Residencial Vista Parque:
>
> - Tipo: apartamento à venda, na planta
> - Endereço: Rua das Palmeiras, 1200, Jardim Botânico, Curitiba (PR), CEP 80210-000
> - 3 quartos (1 suíte), 2 vagas, 98 m²
> - Preço: R$ 1.150.000
> - Fotos: 12 escolhidas, capa com a fachada. Deixei de fora 3 repetidas e 1 com a marca de outra imobiliária.
>
> Falta só confirmar:
> 1. Os 98 m² são de área privativa ou total?
> 2. Quantos banheiros?
> 3. O valor do condomínio previsto, se houver.
> 4. A tabela de preços é de outubro. O preço continua valendo?
> 5. No site, o endereço aparece completo ou só rua e bairro?

4. User answers "privativa, 2, 650, sim, só rua e bairro". Write new texts (no copy of the book, no contacts of others), run the quality check, and show the compact final review:

> Ficou assim a unidade 804 do Residencial Vista Parque:
>
> - Apartamento à venda, na planta, 98 m² privativos
> - 3 quartos (1 suíte), 2 banheiros, 2 vagas
> - R$ 1.150.000, condomínio previsto de R$ 650
> - No site: Rua das Palmeiras, Jardim Botânico, Curitiba
> - Google: Apartamento 3 quartos à venda no Jardim Botânico
> - 12 fotos, capa com a fachada
>
> Descrição: (texto completo)
>
> Vai direto para o site. Posso cadastrar o imóvel assim?

5. On "sim": create, add the photos in order, and reply:

> Pronto! A unidade 804 já está no site, com as 12 fotos: (link do anúncio)
>
> Quer que eu busque os lugares próximos ou cadastre outra unidade do Vista Parque?

## Change the cover

**User:** Troca a capa do apê da Rua Harmonia pela foto da varanda.

1. `mora.core.property_photos_list` → 9 photos; the current cover is the facade; one photo is labeled Varanda (position 4).
2. Confirm:

> Vou colocar a foto da varanda como capa do apartamento da Rua Harmonia. A fachada passa a ser a segunda foto e o resto continua na mesma ordem. Pode ser?

3. On yes: `mora.core.property_photos_reorder` with all 9 photo ids, the balcony first, and a new `idempotencyKey`.
4. Reply: "Pronto! A capa agora é a foto da varanda: (link do anúncio)".

## Remove a photo

**User:** Tira a foto do banheiro da casa da Rua das Flores.

1. `mora.core.property_photos_list` → 14 photos; one labeled Banheiro, at position 9.
2. Confirm:

> Vou remover a 9ª foto da casa da Rua das Flores, a do banheiro. As outras continuam na mesma ordem. Confirma?

3. On yes: `mora.core.property_photo_remove` with that photo, `expectedPosition: 9`, and a new `idempotencyKey`. On `photo_position_changed`, re-read and ask again.
4. Reply: "Pronto, removi a foto do banheiro. O anúncio agora tem 13 fotos."

## Photo soft-fail

`mora.core.property_photo_from_url` fails → "Não consegui salvar a foto agora. Quer que eu tente de novo?" Never say it was added.

## Comparison link

User: "Monta um comparativo dos imóveis 1009, 5201 e 1496 para eu mandar ao cliente."

Read the three listings, take their codes and the site address from the public link, then reply:

> Aqui está o comparativo da casa da Rua das Flores, do apartamento da Rua Harmonia e da cobertura do Residencial Aurora: https://imobiliaria.example/compare?imoveis=1009%2C5201%2C1496
