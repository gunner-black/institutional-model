---
name: style-review
description: >
  Revisa consistência de estilo, nomenclatura, organização de pastas,
  posicionamento no Atomic Design e uso de tokens em um diff, seguindo as
  convenções do projeto. Use antes de commitar ou quando eu pedir "style
  review". Não use para revisar lógica de negócio.
---

# Skill: Style Review

## Checklist
- [ ] Nomes de componentes em PascalCase; arquivos `.astro` correspondentes.
- [ ] Funções em camelCase; constantes em UPPER_SNAKE_CASE.
- [ ] Componente no nível correto do Atomic Design (`ui/`, `organisms/`,
      `sections/`, `layouts/`, `pages/`).
- [ ] Tokens: componente usa semântico ou de componente; nunca primitivo.
- [ ] Imports ordenados; sem imports não usados.
- [ ] Sem código comentado morto.
- [ ] Textos de UI em `src/i18n/pt-BR.ts`; sem hardcode.
- [ ] Commits no padrão `tipo(escopo): descrição`.
- [ ] Sem `.env`, `dist/`, `.astro/`, `node_modules/` no diff.

## Saída
Lista de achados com severidade (bloqueante / aviso / sugestão) e a correção
proposta para cada bloqueante.