import { defineField, defineType } from 'sanity';

export const priceTier = defineType({
  name: 'priceTier',
  title: 'Faixa de preço',
  type: 'object',
  fields: [
    defineField({
      name: 'minQuantity',
      title: 'Quantidade mínima',
      type: 'number',
      validation: (rule) => rule.required().greaterThan(0),
    }),
    defineField({
      name: 'unitPrice',
      title: 'Preço unitário (R$)',
      type: 'number',
      validation: (rule) => rule.required().greaterThan(0).precision(2),
    }),
  ],
  preview: {
    select: { minQuantity: 'minQuantity', unitPrice: 'unitPrice' },
    prepare: ({ minQuantity, unitPrice }) => ({
      title: `A partir de ${minQuantity ?? '?'}`,
      subtitle: typeof unitPrice === 'number' ? `R$ ${unitPrice.toFixed(2)}` : 'Sem preço',
    }),
  },
});
