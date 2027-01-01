# STATUS.md — Estado atual do projeto

Última atualização: [data]
Sessão: [número ou descrição]

## Fases concluídas

### Fase 0 — Fundação (concluída)
- `astro.config.mjs` com `@sanity/astro`, `output: 'static'`, sem adapter.
- `sanity.config.ts` e `sanity.cli.ts`.
- Scripts em `package.json`: dev, build, check, sanity:typegen, test, lint.
- `.env.example` (sem valores) e `.gitignore` adequado.
- Estrutura de pastas conforme CLAUDE.md.

### Fase 1 — Schema Sanity (concluída)
- Documentos: `product`, `category`, `post`, `quote`.
- Objetos: `variant`, `seo`, `priceTier`.
- `pricingType` com valores: fixed, perMeasure, configurable, onRequest, tiered.
- Campos condicionais por `pricingType` via `hidden`.
- Variantes em array `variants` com sku, price, stock, attributes, images.
- `category` como reference com hierarquia via `parent`.
- `sanity:typegen` rodando sem erro.

### Tarefa extra — Lógica de preço (concluída)
- `src/lib/pricing.ts` com `calculatePrice(product, inputs)`.
- Contrato: `PricingInput`, `PricingResult`, `PricingIssue`, `PricingProduct`, `PricingBreakdown`.
- Tipos implementados: fixed, perMeasure, configurable, tiered, onRequest.
- `PricingProduct` = `Pick<Product, ...>` (campos usados pela regra).
- Testes em `tests/pricing.test.ts` cobrindo casos felizes e de borda.

## Decisões resolvidas na lógica de preço

- **tiered abaixo da 1ª faixa**: não calcular; `issue.code = BELOW_MOQ` com
  `minimumQuantity`. Primeira faixa = pedido mínimo (MOQ).
- **minPrice**: por item, piso do TOTAL (não do unitário). Transversal a fixed,
  perMeasure, configurable, tiered. Não se aplica a onRequest. Precedência:
  cálculo do tipo → validação (MOQ/limites) → minPrice → arredondamento.
- **tiered faixa**: flat rate para todas as unidades; breakdown expõe
  `tierMinQty` e `unitPrice`.
- **isEstimate**: true em perMeasure e configurable; false em fixed, tiered,
  onRequest. Distinguir ON_REQUEST de erro pelo `issue.code`.
- **issue**: objeto tipado com `code`, `message`, `field?`, `minimumQuantity?`,
  `allowedRange?`. Função nunca lança exceção para erro de negócio.
- **variante em tiered**: `variant.price` é ignorado na v1; faixas são do produto.
- **breakdown**: `unitPrice`, `quantity`, `lineTotal`, `variantSku?`,
  `tierMinQty?`, `minPriceApplied?`, `optionsApplied?`.
- **servidor**: `/api/quote` recalcula com a mesma função; nunca confia no
  `amount` do cliente.

## Decisões abertas para a Fase 2 (resolvidas na conversa)

- **Portfólio**: destaques na Home + silo `/portfolio` com página de detalhe
  `/portfolio/[slug]`.
- **Contato**: adiado para a Fase 4 (junto com o formulário de cotação). Na
  Fase 2, apenas canais clicáveis (WhatsApp, telefone, e-mail) e página
  institucional sem endpoint.
- **Blog**: categorias e tags.
- **Idioma**: pt-BR apenas; i18n (es/en) após todas as fases. Strings
  centralizadas em `src/i18n/pt-BR.ts` para facilitar a futura tradução.
- **Tokens**: o agente propõe em 3 camadas (primitivos, semânticos, componente);
  o usuário valida antes de qualquer componente ser gerado.
- **Cloudflare**: `output: 'static'`, sem adapter na Fase 2. Endpoint de cotação
  da Fase 4 como Cloudflare Pages Function em `functions/`.
- **Stack**: Astro + Sanity, sem troca.

## Próxima fase

**Fase 2 — Construção visual do site institucional**

Ordem dos lotes (reformulada com Atomic Design + impeccable):
- Lote 0: Extensão de schema (settings, portfolioCase, teamMember, sobre,
  blogCategory, blogTag) + `sanity:typegen`.
- Lote 1: Contexto de design + tokens em 3 camadas + style guide.
  **Ponto de parada obrigatório**: usuário valida tokens antes do Lote 2.
- Lote 2: Átomos e moléculas (Atomic Design níveis 1 e 2).
- Lote 3: Organismos compartilhados (nível 3).
- Lote 4: BaseLayout + template + Home (níveis 4 e 5).
- Lote 5: Sobre + Portfólio (listagem + detalhe).
- Lote 6: Blog (listagem, paginação, artigo, categorias, tags).
- Lote 7: Contato (canais apenas), 404, sitemap, robots, auditoria final
  com `/audit` e `/critique` da skill impeccable.

## Pendências / riscos conhecidos

- Verificar se o schema da Fase 1 tem `measureLimits` e `priceTiers` com
  `minQty`/`unitPrice`. Se não, o Lote 0 da Fase 2 precisa incluí-los
  (ou a lógica de preço usa constantes documentadas como fallback).
- `settings`, `portfolioCase`, `teamMember`, `sobre` **não existem** no schema
  atual — são escopo do Lote 0 da Fase 2.
- O repositório ainda não tem `CLAUDE.md`, `RULES.md`, `STATUS.md` versionados;
  estão apenas no Project Knowledge. **Ação imediata**: versionar e manter
  espelho no Project Knowledge.