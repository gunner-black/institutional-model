# CLAUDE.md — Site Institucional + Catálogo B2B (Astro + Sanity)

## Visão em uma frase
Site híbrido (institucional + catálogo com cotação) para empresa de mineração,
pedreiras e beneficiamento de pedras (mármore, granito, Pedra Cariri e outras).
A parte institucional (Home, Sobre, Portfólio, Blog) alimenta a transacional
(catálogo com cotação), sem checkout, sem carrinho complexo, sem cadastro
obrigatório e sem gateway de pagamento.

## Stack
- Frontend: Astro, `output: 'static'` na Fase 2 (sem adapter)
- CMS: Sanity (schemas TypeScript, GROQ com `defineQuery`, TypeGen)
- Deploy: Cloudflare Pages (build local antes de subir)
- Estilo: design tokens em 3 camadas (primitivos → semânticos → componente)
- Testes: Vitest (unitário) + Playwright (E2E) + Lighthouse CI
- Analytics: Cloudflare Web Analytics primeiro; GA4 depois, via Partytown
- Idioma: pt-BR (i18n es/en após todas as fases; strings em `src/i18n/pt-BR.ts`)

## Comandos
- `npm run dev` — servidor local
- `npm run build` — build de produção (rodar antes de qualquer deploy)
- `npm run check` — astro check + typecheck
- `npm run sanity:typegen` — regenera tipos após mudar schema ou GROQ
- `npm run test` — Vitest
- `npm run test:e2e` — Playwright
- `npm run lint` — lint

## Layout do repositório
- `src/pages/` — rotas (Home, Sobre, Portfólio, Loja, Blog, Contato)
- `src/layouts/` — BaseLayout e templates
- `src/components/` — Atomic Design: `ui/` (átomos/moléculas), `organisms/`, `sections/`
- `src/lib/` — lógica pura (pricing, validação, formatadores)
- `src/sanity/` — client, queries GROQ, tipos gerados
- `src/styles/design-system/` — tokens em 3 camadas + globais
- `src/i18n/pt-BR.ts` — strings centralizadas
- `sanity/schemas/` — schemas do Studio
- `tests/` — Vitest e Playwright
- `skills/` — skills do projeto
- `.ai/memory/` — STATUS.md e DECISIONS.md
- `.github/copilot-instructions.md` — regras condensadas para o Copilot
- `functions/` — Cloudflare Pages Functions (Fase 4)

## Regras de arquitetura (não negociáveis)
1. Lógica de preço NÃO vive no Sanity. Vive em `src/lib/pricing.ts`, funções
   puras e testáveis. O Sanity armazena dados canônicos; o cálculo é do frontend.
2. Zero JavaScript por padrão no Astro. Ilhas só para configurador, quote basket,
   formulário multi-step e menu mobile.
3. Toda query GROQ usa `defineQuery` com nome PascalCase terminado em `Q`
   (ex: `ProdutoPorSlugQ`), e roda `sanity:typegen` antes de ser usada.
4. Tipos do TypeGen são obrigatórios; nunca `any` para dados do Sanity.
5. `minPrice` é piso do TOTAL do item, transversal a fixed/perMeasure/
   configurable/tiered; não se aplica a onRequest.
6. `tiered`: flat rate para todas as unidades; primeira faixa é MOQ; abaixo
   dela, `amount: null` + `issue.code = BELOW_MOQ` com `minimumQuantity`.
7. `issue` é objeto tipado (`code`, `message`, `field?`, `minimumQuantity?`,
   `allowedRange?`). Funções de preço nunca lançam exceção para erro de negócio.
8. `isEstimate`: true em perMeasure e configurable; false em fixed, tiered,
   onRequest. Distinguir ON_REQUEST de erro pelo `issue.code`.
9. Em `tiered`, `variant.price` é ignorado na v1 (faixas são do produto).
10. O endpoint `/api/quote` (Fase 4) recalcula com a mesma `calculatePrice`;
    nunca confia no `amount` enviado pelo cliente.
11. Design system em Atomic Design (átomos → moléculas → organismos →
    template → página). Componente nunca lê token primitivo diretamente.
12. Tokens em 3 camadas: primitivos (valores brutos), semânticos (o que os
    componentes referenciam), componente (escopo específico).
13. pt-BR apenas; strings centralizadas em `src/i18n/pt-BR.ts`.

## O que NUNCA fazer
- Não sugerir trocar a stack (Astro + Sanity + Cloudflare) sem pedido explícito.
- Não adicionar checkout, carrinho complexo, área do cliente ou gateway.
- Não criar campo no schema sem atualizar TypeGen e a query correspondente.
- Não inventar campos de produto que não existam no schema canônico.
- Não commitar `.env`, tokens ou chaves.
- Não gerar componente antes de os tokens serem validados pelo usuário.
- Não instalar `@astrojs/cloudflare` na Fase 2 (build é 100% estático).
- Não usar `any` para dados do Sanity; se o tipo gerado não cobrir, ajustar a
  query, não o tipo.
- Não ler token primitivo em componente; usar semântico ou de componente.

## Estado atual
Ver `.ai/memory/STATUS.md` (anexado ao Project Knowledge). Atualize-o ao final
de cada sessão relevante via "wrap".