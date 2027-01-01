import { defineArrayMember, defineField, defineType } from 'sanity';

export const quoteOption = defineType({
  name: 'quoteOption',
  title: 'Opção escolhida',
  type: 'object',
  fields: [
    defineField({ name: 'key', title: 'Chave', type: 'string' }),
    defineField({ name: 'value', title: 'Valor', type: 'string' }),
  ],
});

export const quoteItem = defineType({
  name: 'quoteItem',
  title: 'Item',
  type: 'object',
  fields: [
    // Fraca: um orçamento antigo não pode impedir a exclusão do produto.
    defineField({
      name: 'product',
      title: 'Produto',
      type: 'reference',
      to: [{ type: 'product' }],
      weak: true,
    }),
    defineField({ name: 'sku', title: 'SKU', type: 'string' }),
    defineField({ name: 'name', title: 'Nome', type: 'string' }),
    defineField({
      name: 'quantity',
      title: 'Quantidade',
      type: 'number',
      validation: (rule) => rule.required().greaterThan(0),
    }),
    defineField({ name: 'width', title: 'Largura (m)', type: 'number' }),
    defineField({ name: 'length', title: 'Comprimento (m)', type: 'number' }),
    defineField({
      name: 'options',
      title: 'Opções',
      type: 'array',
      of: [defineArrayMember({ type: 'quoteOption' })],
    }),
    defineField({ name: 'estimatedAmount', title: 'Valor estimado (R$)', type: 'number' }),
  ],
  preview: {
    select: { title: 'name', sku: 'sku', quantity: 'quantity' },
    prepare: ({ title, sku, quantity }) => ({ title, subtitle: `${sku} · qtd. ${quantity}` }),
  },
});

// Sem slug (exceção aprovada). O endpoint grava com _id "quote.<uuid>" para não ser público.
export const quote = defineType({
  name: 'quote',
  title: 'Orçamento',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Nome',
      type: 'string',
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'email',
      title: 'E-mail',
      type: 'email',
      readOnly: true,
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'phone', title: 'Telefone', type: 'string', readOnly: true }),
    defineField({ name: 'company', title: 'Empresa', type: 'string', readOnly: true }),
    defineField({ name: 'message', title: 'Mensagem', type: 'text', readOnly: true }),
    defineField({
      name: 'items',
      title: 'Itens',
      type: 'array',
      of: [defineArrayMember({ type: 'quoteItem' })],
      readOnly: true,
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'status',
      title: 'Situação',
      type: 'string',
      options: {
        list: [
          { title: 'Novo', value: 'new' },
          { title: 'Em andamento', value: 'inProgress' },
          { title: 'Respondido', value: 'answered' },
          { title: 'Encerrado', value: 'closed' },
        ],
      },
      initialValue: 'new',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'submittedAt', title: 'Enviado em', type: 'datetime', readOnly: true }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'email' },
  },
});
