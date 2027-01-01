# Instruções para o Copilot

## Stack
Astro (output static) + Sanity (schemas em TypeScript, GROQ, TypeGen) +
Cloudflare Pages (static, sem adapter na Fase 2).

## Comandos
- npm run dev / build / check / test / lint
- npm run sanity:typegen (obrigatório após alterar schema ou GROQ)

## Regras críticas
- Lógica de preço em src/lib/pricing.ts, funções puras, sem acesso ao Sanity.
- Sanity armazena dados canônicos; cálculo é do frontend.
- Zero JavaScript por padrão no Astro. Ilhas só para configurador, quote basket,
  formulário multi-step e menu mobile.
- Queries GROQ com defineQuery, nome PascalCase terminado em Q.
- Tipos do TypeGen obrigatórios; nunca `any` para dados do Sanity.
- Nunca commitar .env, tokens ou chaves.
- Sem checkout, carrinho complexo, área do cliente ou gateway.
- minPrice é piso do total do item, transversal a todos os tipos com valor.
- tiered: flat rate; primeira faixa é MOQ; issue BELOW_MOQ com minimumQuantity.
- issue é objeto tipado (code, message, field?, minimumQuantity?, allowedRange?).
- Funções de preço nunca lançam exceção para erro de negócio.

## Estrutura
- src/pages/ — rotas
- src/components/ — componentes (Atomic Design)
- src/lib/ — lógica pura (pricing, validação)
- src/sanity/ — client, queries, tipos gerados
- sanity/schemas/ — schemas do Studio
- tests/ — Vitest e Playwright
- .ai/memory/ — STATUS.md e DECISIONS.md