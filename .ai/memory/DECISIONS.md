# DECISIONS.md — Log de decisões

## [data] — Stack
Astro + Sanity + Cloudflare Pages (static). Sem adapter na Fase 2.
Alternativas descartadas: Next.js + Payload, WordPress + WooCommerce + CatalogX.

## [data] — minPrice transversal
minPrice é piso do total do item, aplicado a fixed/perMeasure/configurable/tiered.
Não se aplica a onRequest. Precedência: cálculo → validação → minPrice → arredondamento.
Motivo: campo é do produto, não do tipo de preço; piso do item evita
recalcular unitário.

## [data] — tiered flat rate
Preço da faixa alcançada vale para todas as unidades.
Motivo: padrão do setor de pedra/agregado; briefing original descreve
"quanto mais unidades menor o preço unitário".

## [data] — tiered MOQ
Primeira faixa é o pedido mínimo. Abaixo dela: amount null + issue BELOW_MOQ
com minimumQuantity.
Motivo: B2B de pedra tem pedido mínimo real; texto livre não permite UI
bloquear com precisão.

## [data] — Cloudflare static
output: 'static' sem adapter na Fase 2. Endpoint de cotação na Fase 4 como
Pages Function em functions/api/quote.ts.
Motivo: documentação do Astro recomenda static quando a maioria das rotas
não precisa de SSR; Pages Functions são independentes do build do Astro.

## [data] — Portfólio
Destaques na Home + silo /portfolio + detalhe /portfolio/[slug].
Motivo: detalhe é o que conecta case → produto e alimenta o funil.

## [data] — Contato adiado
Canais clicáveis na Fase 2; formulário funcional na Fase 4 junto com cotação.
Motivo: evita abrir endpoint antes de ter a lógica de cotação pronta.

## [data] — Blog com categorias e tags
Ambos. Filtro por categoria e por tag na listagem.
Motivo: briefing original citava ambos.

## [data] — i18n pós-fases
pt-BR apenas agora. Strings centralizadas em src/i18n/pt-BR.ts.
Motivo: facilitar es/en depois sem refatorar componentes.