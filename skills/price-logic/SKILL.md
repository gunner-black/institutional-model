---
name: price-logic
description: >
  Implementa e testa funções puras de cálculo de preço para o catálogo B2B
  (fixed, perMeasure, configurable, tiered, onRequest), incluindo minPrice
  transversal, MOQ da primeira faixa, isEstimate por tipo, issue tipado e
  breakdown. Use quando a tarefa envolver src/lib/pricing.ts, cálculo de
  estimativa no configurador ou testes de preço. Não use para estilizar o
  configurador nem para alterar o schema do Sanity.
---

# Skill: Lógica de preço

## Fluxo
1. Receber a especificação do tipo de preço e os campos disponíveis em
   `PricingProduct`.
2. Escrever a função pura em `src/lib/pricing.ts`, com tipos explícitos.
3. Escrever os testes em `tests/pricing.test.ts` antes ou junto com a função.
4. Rodar `npm run test` mentalmente e listar os casos cobertos.

## Contrato
- `PricingProduct = Pick<Product, 'pricingType' | 'basePrice' | 'minPrice' |
  'unit' | 'currency' | 'variants' | 'priceTiers' | 'options' | 'measureLimits'>`.
- `PricingInput = { quantity, width?, length?, options?, variantSku? }`.
- `PricingIssue = { code, message, field?, minimumQuantity?, allowedRange? }`.
- `PricingBreakdown = { unitPrice, quantity, lineTotal, variantSku?, tierMinQty?,
  minPriceApplied?, optionsApplied? }`.
- `PricingResult = { amount, currency, isEstimate, breakdown, issue }`.
- `calculatePrice(product, inputs): PricingResult`.

## Regras por tipo
- fixed: `basePrice * quantity`; `isEstimate: false`.
- perMeasure: `basePrice * width * length * quantity`; `isEstimate: true`;
  valida `measureLimits` (`INVALID_INPUT`/`OUT_OF_RANGE` com `allowedRange`).
- configurable: `(basePrice + soma das opções) * quantity`; `isEstimate: true`;
  opção desconhecida → `INVALID_INPUT` com `field: 'options'`.
- tiered: primeira faixa é MOQ; abaixo → `amount: null` +
  `issue.code = BELOW_MOQ` com `minimumQuantity`; flat rate para todas as
  unidades; `isEstimate: false`; `variant.price` ignorado na v1; breakdown
  expõe `tierMinQty` e `unitPrice`.
- onRequest: `amount: null`, `isEstimate: false`, `issue.code = ON_REQUEST`
  (não é erro; UI permite adicionar à cesta).

## Regras transversais
- Variante sobrescreve `basePrice` em fixed/perMeasure/configurable; ignorada
  em tiered.
- Precedência: cálculo do tipo → validação (MOQ/limites/opções) → `minPrice` →
  arredondamento → breakdown.
- `minPrice`: piso do TOTAL do item; aplica-se a fixed/perMeasure/configurable/
  tiered; não a onRequest; `breakdown.minPriceApplied = true` quando aplicado.
- Arredondamento em centavos, uma vez, no total do item.
- Função nunca lança exceção para erro de negócio; exceção só para erro de
  programação.
- Campos ausentes: `basePrice` em fixed → `MISSING_PRICE`; `priceTiers` em
  tiered → `MISSING_PRICE`; `measureLimits` ausente → pula validação.

## Casos obrigatórios de teste
- Caso feliz de cada tipo.
- Medida zero/negativa; quantidade zero/negativa.
- `MISSING_PRICE`, `BELOW_MOQ` (com `minimumQuantity`), `OUT_OF_RANGE` (com
  `allowedRange`), `INVALID_INPUT`.
- `minPrice` aplicado em cada tipo com valor; não aplicado em onRequest.
- Arredondamento para duas casas, com moeda explícita.
- Faixas de tiered sem sobreposição e sem lacunas.
- Variante sobrescrevendo base em fixed/perMeasure/configurable; ignorada em
  tiered.

## Saída
- Função + testes + resumo dos casos cobertos.
- Comandos a rodar (`npm run test`).