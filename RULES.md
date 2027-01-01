# RULES.md — Regras específicas do projeto

Este arquivo detalha as regras por área. O `CLAUDE.md` dá o resumo; aqui está
o contrato técnico. Consulte a seção relevante antes de gerar código.

---

## 1. Schema Sanity

- Usar `defineType` e `defineField` de `sanity`.
- `pricingType` é select com valores: `fixed`, `perMeasure`, `configurable`,
  `onRequest`, `tiered`.
- Campos condicionais por `pricingType` usam `hidden: ({ parent }) => ...`.
- Variantes em array `variants` dentro do documento `product`, com `sku`,
  `price`, `stock`, `attributes` (cor, acabamento, espessura) e `images`.
- `category` é reference para `category`, com hierarquia via `parent`.
- `seo` é group reutilizável com `metaTitle`, `metaDescription`, `ogImage`.
- Todo documento novo tem `slug` com `options: { source: 'name' }` e
  `validation: rule => rule.required()`.
- Referências com integridade obrigatória usam `weak: false` explícito.
- `priceTiers` (para `tiered`) é array com `minQty`, `maxQty?`, `unitPrice`.
- `measureLimits` (para `perMeasure`/`configurable`) tem `minWidth?`,
  `maxWidth?`, `minLength?`, `maxLength?`.
- `minPrice` é campo numérico opcional no `product` (piso do total do item).
- Documentos da Fase 2: `settings` (global), `portfolioCase`, `teamMember`
  (ou `author`), `sobre` (documento único), `blogCategory`, `blogTag`.
- Não alterar `product`, `variant`, `priceTier` ou `quote` sem pedido explícito.

## 2. GROQ e TypeGen

- Queries em `src/sanity/queries.ts`, com `defineQuery`.
- Nome no formato `ProdutoPorSlugQ`, `ListaCategoriasQ`, `SettingsQ`, etc.
- Após criar ou alterar query: `npm run sanity:typegen` e usar o tipo
  `...QResult` gerado.
- Não usar `any` para dados do Sanity. Se o tipo gerado não cobrir, ajustar a
  query, não o tipo.
- Paginação do blog usa `$start`/`$end` na query; canonical auto-referente.
- Imagens via `@sanity/image-url` ou `<Image />` do Astro; nunca `<img>` cru.

## 3. Lógica de preço (`src/lib/pricing.ts`)

### Contrato

```ts
type PricingProduct = Pick<Product,
  'pricingType' | 'basePrice' | 'minPrice' | 'unit' | 'currency'
  | 'variants' | 'priceTiers' | 'options' | 'measureLimits'
>;

type PricingInput = {
  quantity: number;
  width?: number;
  length?: number;
  options?: Array<{ key: string; value: string }>;
  variantSku?: string;
};

type PricingIssue = {
  code: 'ON_REQUEST' | 'BELOW_MOQ' | 'OUT_OF_RANGE' | 'INVALID_INPUT' | 'MISSING_PRICE';
  message: string;
  field?: 'width' | 'length' | 'quantity' | 'options' | 'variant';
  minimumQuantity?: number;
  allowedRange?: { min?: number; max?: number };
};

type PricingBreakdown = {
  unitPrice: number | null;
  quantity: number;
  lineTotal: number | null;
  variantSku?: string;
  tierMinQty?: number;
  minPriceApplied?: boolean;
  optionsApplied?: Array<{ key: string; cost: number }>;
};

type PricingResult = {
  amount: number | null;
  currency: string;
  isEstimate: boolean;
  breakdown: PricingBreakdown | null;
  issue: PricingIssue | null;
};

function calculatePrice(product: PricingProduct, inputs: PricingInput): PricingResult;
```

### Regras por tipo
fixed: amount = basePrice * quantity. isEstimate: false.

perMeasure: amount = basePrice * width * length * quantity.
isEstimate: true. Valida measureLimits; fora dos limites →
INVALID_INPUT ou OUT_OF_RANGE com allowedRange.

configurable: amount = (basePrice + soma das opções) * quantity.
isEstimate: true. Opção desconhecida → INVALID_INPUT com field: 'options'.

tiered: primeira faixa é MOQ. Abaixo dela → amount: null +
issue.code = BELOW_MOQ com minimumQuantity. Faixa alcançada vale para
todas as unidades (flat rate). isEstimate: false. variant.price é
ignorado na v1. breakdown expõe tierMinQty e unitPrice.

onRequest: amount: null, isEstimate: false,
issue.code = ON_REQUEST. Não é erro; a UI permite adicionar à cesta.

### Regras transversais
Variante: quando existe variantSku e a variante tem price, ele
substitui basePrice em fixed, perMeasure e configurable. Em tiered,
é ignorado.

Precedência: cálculo do tipo → validação (MOQ/limites/opções) →
minPrice → arredondamento → montagem do breakdown.

minPrice: piso do TOTAL do item, não do unitário. Aplica-se a fixed,
perMeasure, configurable e tiered. Não se aplica a onRequest. Quando
aplicado, breakdown.minPriceApplied = true.

Arredondamento: em centavos, uma única vez, no total do item.

issue: objeto tipado; a função nunca lança exceção para erro de negócio.
Exceção só para erro de programação (ex: pricingType desconhecido).

Campos ausentes: basePrice ausente em fixed → MISSING_PRICE;
priceTiers ausente em tiered → MISSING_PRICE; measureLimits ausente
→ pula validação de limites (documentar).

Servidor: /api/quote (Fase 4) recalcula com a mesma calculatePrice;
nunca confia no amount do cliente.

---

### Testes obrigatórios (tests/pricing.test.ts)
Caso feliz de cada tipo.

Medida zero ou negativa; quantidade zero ou negativa.

Produto sem preço (MISSING_PRICE).

BELOW_MOQ com minimumQuantity correto.

OUT_OF_RANGE com allowedRange correto.

minPrice aplicado em cada tipo com valor; não aplicado em onRequest.

Arredondamento para duas casas, com moeda explícita.

Faixas de tiered sem sobreposição e sem lacunas.

Variante sobrescrevendo base em fixed/perMeasure/configurable;
ignorada em tiered.

---

## 4. Astro e componentes
output: 'static' por padrão. Sem adapter na Fase 2.

Componentes .astro para tudo que é estático. Ilhas React/Svelte/Solid
apenas para configurador, quote basket, formulário multi-step e menu mobile.

Imagens via <Image /> do Astro ou @sanity/image-url; nunca <img> com
URL crua do Sanity sem otimização.

Todo componente de UI recebe class e id opcionais para composição.

Componentes de card (ProductCard, CaseCard, PostCard) recebem props
tipadas e não fazem fetch; o fetch é da página.

Organismos que consomem dados (Header, Footer) recebem props ou usam query
na página; não fazem fetch próprio no style guide (usam mock).

Rotas dinâmicas (/portfolio/[slug], /blog/[slug]) usam getStaticPaths.

## 5. Design system e tokens
Tokens em 3 camadas, em src/styles/design-system/:

Primitivos: escalas de cor (OKLCH), espaçamento, tipografia, raio,
sombra, breakpoints. Valores brutos; não usados diretamente na UI.

Semânticos: --ds-color-surface, --ds-color-text-primary,
--ds-action-primary, --ds-border-subtle, --ds-status-*, etc.
Referenciam primitivos.

Componente: --button-primary-bg, --card-border, etc. Escopo
específico; referenciam semânticos.

Componente nunca lê token primitivo diretamente; usa semântico ou de componente.

Tokens são propostos pelo agente e validados pelo usuário antes de
qualquer componente ser gerado. Mudança de token depois = retrabalho.

style-guide.astro renderiza todos os tokens e componentes visualmente.

Tipografia: H1 e H2 com texto real (títulos de seção e navegação); corpo e
textos auxiliares com Lorem Ipsum.

A skill /impeccable é usada como direção e auditoria (/audit, /critique,
/polish, /teach-impeccable), não como geradora de layout.

## 6. Atomic Design
Cinco níveis hierárquicos; cada nível usa o anterior como base:

Átomos: Button, Badge, Input, Text, Link, Image wrapper.

Moléculas: Card, FormField, NavLink, Breadcrumb, SectionHeader.

Organismos: Header, Footer, Section, ProductCard, CaseCard,
PostCard, CTASection, Hero (variantes home/interna/blog).

Template: BaseLayout, PageTemplate — estrutura sem conteúdo real.

Páginas: templates preenchidos com dados do Sanity.

Componentes reutilizáveis têm aparência única em todas as páginas.

Cada página tem layout próprio, mas compartilha o mesmo design system.

## 7. Blog
URL sem data: /blog/[slug].

Template único de artigo.

Imagem de capa, Article JSON-LD, breadcrumb, meta tags.

Paginação /blog/2... com canonical auto-referente.

Categorias e tags; filtro por ambos.

Botões de compartilhamento para redes sociais.

CTAs contextuais para relatedProducts e para contato (Fase 4: cotação).

Links internos entre posts (clusters) e para o catálogo/contato.

## 8. Portfólio
Destaques na Home (seção) + silo /portfolio (listagem) + detalhe
/portfolio/[slug].

Detalhe tem galeria, descrição, produtos usados (relatedProducts, link
para a Loja mesmo que a Loja seja da Fase 3), CreativeWork/ItemList
JSON-LD.

getStaticPaths para os cases.

## 9. SEO / AEO
JSON-LD Organization na Home e Sobre.

JSON-LD WebSite na Home.

JSON-LD Product na página de produto (Fase 3), com offers quando houver
preço; para onRequest, usar priceSpecification ou omitir price.

JSON-LD Article no blog, com author, datePublished, headline.

JSON-LD BreadcrumbList em todas as páginas internas.

JSON-LD LocalBusiness/Organization com contactPoint em Contato.

Meta tags e Open Graph por página, com fallback de settings.

Canonical em todas as páginas; paginação com canonical auto-referente.

sitemap.xml e robots.txt finais.

Semântica HTML e HTML completo no primeiro render (sem depender de JS).

## 10. Acessibilidade
Todo input tem <label> associado.

Erros de formulário usam aria-invalid e aria-describedby.

Foco gerenciado entre etapas do multi-step.

Contraste mínimo AA; não usar apenas cor para indicar estado.

Skip link no BaseLayout.

Menu mobile acessível por teclado.

## 11. i18n
pt-BR apenas até o fim de todas as fases.

Strings centralizadas em src/i18n/pt-BR.ts; componentes não hardcodam texto
de UI.

i18n (es/en) é implementação futura; não criar rotas nem schema de i18n agora.

## 12. Formulário e quote basket (Fase 4)
Validação com Zod, compartilhada entre cliente e endpoint.

Multi-step: revisão → contato → confirmação. Estado persistido entre etapas.

Endpoint em functions/api/quote.ts (Cloudflare Pages Function).

Validação server-side obrigatória; recalcular preço com calculatePrice.

Turnstile ou honeypot no endpoint para spam.

Item com issue de erro (BELOW_MOQ, OUT_OF_RANGE, INVALID_INPUT,
MISSING_PRICE) não entra na cesta. ON_REQUEST entra.

Resposta de sucesso: mensagem clara + resumo do pedido.

## 13. Git
Commits pequenos, um por lote aprovado.

Mensagem no formato tipo(escopo): descrição (conventional commits).

Nunca commitar .env, dist/, .astro/, node_modules/.

## 14. Cloudflare e deploy
Fase 2: output: 'static', sem @astrojs/cloudflare. Publicar dist/ no
Cloudflare Pages.

Fase 4: endpoint como Pages Function em functions/, independente do build
do Astro.

Build local (npm run build) antes de qualquer deploy.

Analytics: Cloudflare Web Analytics primeiro; GA4 depois, via Partytown, se
necessário.