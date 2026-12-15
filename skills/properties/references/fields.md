# Listing fields in plain words

Use the **Label** column when talking to the user. Never show the technical name. Limits are enforced by Mora; when a save fails, translate the message into plain words.

## Contents

- Identity and status
- Prices and fees
- Characteristics
- Location
- Texts and SEO
- Internal management
- Development fields
- Status words

## Identity and status

| Field | Label for the user | Meaning and limits | Critical |
| --- | --- | --- | --- |
| `title` | Título do anúncio | 1–120 characters. Shown on the listing page. | Yes |
| `kind` | Tipo | apartment, house, penthouse, commercial, land, warehouse, rural (apartamento, casa, cobertura, comercial, terreno, galpão, rural) | Yes |
| `purposes` | Finalidade | One or more of sale, rent, daily, season (venda, aluguel, temporada diária, temporada) | Yes |
| `situation` | Situação da obra | ready, plan, building (pronto, na planta, em construção) | Yes |
| `available` | Disponível no site | true shows it, false takes it off the site | Yes |
| `status` | Situação do anúncio | public, hidden, draft, sold, rented (no site, fora do site, rascunho, vendido, alugado) | Yes |
| `highlight` | Destaque | Featured on the site | No |

## Prices and fees

All values in whole reais.

| Field | Label for the user | Meaning and limits | Critical |
| --- | --- | --- | --- |
| `price` | Preço de venda | Greater than zero | Yes |
| `rentalPrice` | Aluguel mensal | | Yes |
| `dailyPrice` / `seasonPrice` | Diária / temporada | | Yes |
| `promotional` | Em promoção | With it on, the promotional price must be below the price; with it off, the promotional price is zero | Yes |
| `promo` | Preço promocional | Below `price` | Yes |
| `condoFee` | Condomínio | Monthly | Yes |
| `propertyTax` | IPTU | | Yes |
| `otherFees` | Outras taxas | List of extra fees | Yes |
| `payment` | Condições de pagamento | Free text (entrada, financiamento, FGTS). Often cites values | Yes |
| `trade` | Aceita permuta | | No |

## Characteristics

| Field | Label for the user | Limits |
| --- | --- | --- |
| `rooms` / `suites` | Quartos / suítes | 0–99 |
| `baths` | Banheiros | 0–99 |
| `spots` | Vagas | 0–99 |
| `area` | Área total (m²) | 0–100000 |
| `privateArea` | Área privativa (m²) | Not above the total area |
| `commonArea` | Área comum (m²) | |
| `year` / `yearRenovated` | Ano de construção / reforma | 1800–2100 |
| `floors`, `unitsPerFloor`, `elevators` | Andares, unidades por andar, elevadores | |
| `furnishing` | Mobília | unfurnished, semi-furnished, furnished (sem mobília, semimobiliado, mobiliado) |
| `finishingStandard` | Padrão de acabamento | basic, standard, high, luxury |
| `sunPosition` | Sol | morning, afternoon, full (manhã, tarde, o dia todo) |
| `petFriendly` | Aceita pet | |
| `featureTags` | Itens do imóvel | What belongs to the unit itself (varanda, ar-condicionado). Up to 40, no repeats, from the catalog items for the unit |
| `amenities` | Comodidades do condomínio | What the building or condominium offers (piscina, espaço gourmet). Up to 40, no repeats, from the catalog items for the condominium. An item valid for both goes here only |
| `condominium` | Em condomínio | Yes/no. Not the same as a development |

## Location

Only for standalone listings. Units inherit from the development.

| Field | Label for the user | Limits |
| --- | --- | --- |
| `cep` | CEP | 8 digits |
| `street`, `number`, `complement` | Rua, número, complemento | Required: street and number |
| `district` | Bairro | Required, up to 80 |
| `city` / `state` | Cidade / UF | City required; state as the two-letter code |
| `addressDisplay` | Como o endereço aparece no site | Lets the agency hide the exact number |
| `developmentId` + `unit` | Empreendimento e número da unidade | Unit number 1–40 characters, only inside a development |

## Texts and SEO

See [seo.md](seo.md) for how to write them.

| Field | Label for the user | Limits | Critical |
| --- | --- | --- | --- |
| `description` | Descrição do anúncio | Up to 4000 characters | Yes |
| `seoTitle` | Título que aparece no Google | Up to 60 characters | Yes |
| `seoDescription` | Texto que aparece abaixo do título no Google | Up to 160 characters | Yes |
| `h1Tag` | Título principal da página | One sentence | Yes |
| `keywords` | Palavras-chave | 3–8 specific terms | No |
| `highlights` | Chamada de destaque | Short text; often cites price or condition | Yes |
| `slug` | Endereço do anúncio no site | **Never send or change** | — |

## Internal management

Not shown on the site. Change only when asked.

`notes` (observações internas), `captor` / `responsible` (captador / responsável, up to 120), `exclusivity` with `exclusivityStart` / `exclusivityEnd` (exclusividade), `keyLocation` / `keyNumber` (chaves), `accessPassword` (senha de acesso: never repeat it back in full), `visitHours` (horário de visita), `commissionRate` (comissão), `distribution` (portais: canalpro, chavesnamao, facebook-marketplace).

## Development fields

| Field | Label for the user |
| --- | --- |
| `title` | Nome do empreendimento |
| `shape` | Formato: vertical (prédio), horizontal (condomínio de casas), planned (bairro planejado) |
| `developer` | Incorporadora (not the builder) |
| `builderId` | Construtora |
| `summary` | Apresentação do empreendimento |
| `commonAreas` | Áreas comuns e lazer |
| `situation`, `constructionProgress` | Situação da obra, percentual concluído |
| `parentId` | Empreendimento principal (only for a child) |
| `document` | Registro de incorporação or matrícula |

## Status words

| Technical | Say |
| --- | --- |
| public | no site |
| hidden | fora do site |
| draft | rascunho |
| sold / rented | vendido / alugado |
| photo position changed | "As fotos mudaram enquanto eu preparava a remoção. Vou recarregar e te mostrar de novo." |
| no watermark | "A imobiliária ainda não tem marca d'água configurada, e por isso a foto não pode ser salva. Um administrador configura isso no app da Mora." |
| ZIP code not found | "Não encontrei esse CEP. Pode conferir?" |
| already imported | "Esse imóvel já foi cadastrado antes. Quer que eu mostre o cadastro atual e atualize o que for preciso?" |
| revision conflict | "Alguém alterou este imóvel enquanto eu preparava a mudança. Vou recarregar e te mostrar de novo." |
| validation error | Explain which information is missing or out of range, using the label |
