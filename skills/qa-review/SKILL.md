---
name: qa-review
description: >
  Revisa uma entrega de código antes de considerar a tarefa concluída, checando
  tipos do TypeGen, imports, casos de borda de preço, acessibilidade, uso de
  JavaScript desnecessário, tokens e segredos. Use quando eu pedir "qa review"
  ou antes de commitar um lote. Não use para gerar código novo.
---

# Skill: QA Review

## Checklist
- [ ] Tipos do TypeGen usados corretamente; sem `any` para dados do Sanity.
- [ ] Queries com `defineQuery` e nome PascalCase terminado em `Q`.
- [ ] `sanity:typegen` rodado após mudança de schema ou query.
- [ ] Funções de preço com casos de borda cobertos por teste (`BELOW_MOQ`,
      `OUT_OF_RANGE`, `INVALID_INPUT`, `MISSING_PRICE`, `minPrice`).
- [ ] `issue` tipado; função não lança exceção para erro de negócio.
- [ ] `minPrice` aplicado como piso do total; não em `onRequest`.
- [ ] `tiered`: flat rate, MOQ na primeira faixa, `variant.price` ignorado.
- [ ] Componentes estáticos sem ilha desnecessária; ilhas justificadas.
- [ ] Tokens: semânticos/componente, nunca primitivos.
- [ ] Labels, foco, contraste, `aria-*`, skip link conferidos.
- [ ] Textos de UI em `src/i18n/pt-BR.ts`.
- [ ] Nenhum token, chave ou `.env` no diff.
- [ ] Comandos de verificação listados (`sanity:typegen`, `check`, `test`).

## Saída
Lista de achados com severidade (bloqueante / aviso / sugestão) e a correção
proposta para cada bloqueante. Se não houver bloqueante, declarar "sem
bloqueantes" e listar avisos/sugestões.