
---
name: sanity-schema
description: >
  Projeta e revisa schemas de documento do Sanity para o catálogo B2B e o site
  institucional deste projeto (product, category, post, quote, settings,
  portfolioCase, teamMember, sobre, blogCategory, blogTag e objetos variant,
  seo, priceTier). Use quando a tarefa envolver criar, alterar ou revisar um
  schema em sanity/schemas/, definir campos condicionais por pricingType,
  modelar variantes, groups ou validações. Não use para escrever queries GROQ
  ou componentes Astro.
---

# Skill: Sanity Schema

## Fluxo
1. Ler o schema canônico em `sanity/schemas/product.ts` e os tipos gerados em
   `src/sanity/types.ts`.
2. Propor o schema em TypeScript com `defineType`/`defineField`.
3. Listar os campos condicionais por `pricingType` e a regra de `hidden`.
4. Indicar se é necessário rodar `sanity:typegen` e quais queries serão afetadas.
5. Gerar também o teste de validação do schema, se aplicável.

## Regras
- `pricingType` é select com `fixed | perMeasure | configurable | onRequest | tiered`.
- Variantes em array `variants` com `sku`, `price`, `stock`, `attributes`, `images`.
- `category` é reference; hierarquia via `parent`.
- `seo` é group reutilizável (`metaTitle`, `metaDescription`, `ogImage`).
- `slug` com `options: { source: 'name' }` e `validation: rule => rule.required()`.
- Referências com integridade obrigatória usam `weak: false`.
- `priceTiers` (tiered): array com `minQty`, `maxQty?`, `unitPrice`.
- `measureLimits` (perMeasure/configurable): `minWidth?`, `maxWidth?`,
  `minLength?`, `maxLength?`.
- `minPrice` é numérico opcional no `product` (piso do total do item).
- Aviso no schema (não bloqueante) quando `pricingType === 'tiered'` e
  `minPrice` conflitar com `firstTier.unitPrice * firstTier.minQty`.
- Documentos da Fase 2: `settings`, `portfolioCase`, `teamMember` (ou `author`),
  `sobre` (único), `blogCategory`, `blogTag`.
- Não alterar `product`, `variant`, `priceTier` ou `quote` sem pedido explícito.

## Referências
- `references/product-fields.md` — lista canônica de campos e tipos.
- `references/pricing-types.md` — comportamento esperado de cada tipo de preço.

## Saída
- Schema em TypeScript.
- Lista de campos condicionais e regras de `hidden`.
- Indicação de `sanity:typegen` e queries afetadas.
- Resumo de mudanças no formato do PROJECT_INSTRUCTIONS.