---
name: astro-component
description: >
  Cria e revisa componentes Astro estáticos seguindo Atomic Design, com foco em
  semântica, acessibilidade, zero JavaScript desnecessário e uso correto de
  tokens (semânticos/componente, nunca primitivos). Use quando a tarefa
  envolver src/components/, src/layouts/, páginas em src/pages/ ou style guide.
  Não use para lógica de preço nem para schemas do Sanity.
---

# Skill: Componente Astro

## Fluxo
1. Identificar o nível do Atomic Design (átomo, molécula, organismo, template,
   página).
2. Identificar se o componente é estático ou precisa de ilha.
3. Se estático, gerar `.astro` com HTML semântico e props tipadas.
4. Se ilha, justificar por que o estado é necessário e usar o menor framework
   possível (ou JS vanilla). Ilhas permitidas: configurador, quote basket,
   formulário multi-step, menu mobile.
5. Verificar acessibilidade: labels, foco, contraste, `aria-*`, skip link.
6. Verificar tokens: componente usa semântico ou de componente, nunca primitivo.
7. Indicar onde o componente será usado e quais dados espera.

## Regras
- Zero JavaScript por padrão.
- Props tipadas com interface local; `class` e `id` opcionais para composição.
- Slots para composição quando fizer sentido.
- Imagens sempre otimizadas (`<Image />` do Astro ou `@sanity/image-url`).
- Cards (`ProductCard`, `CaseCard`, `PostCard`) recebem props tipadas e não
  fazem fetch; o fetch é da página.
- Páginas dinâmicas usam `getStaticPaths`.
- Textos de UI vêm de `src/i18n/pt-BR.ts`; não hardcodar.
- Tokens: semânticos ou de componente; nunca primitivos.
- H1/H2 com texto real; corpo com Lorem Ipsum quando for mock.

## Saída
- Componente `.astro` (ou ilha, com justificativa).
- Lista de props e onde o componente é usado.
- Atualização do `style-guide.astro` quando for átomo/molécula/organismo.
- Resumo de mudanças no formato do PROJECT_INSTRUCTIONS.