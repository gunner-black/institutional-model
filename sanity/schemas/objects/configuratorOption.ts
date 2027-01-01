import { defineArrayMember, defineField, defineType } from 'sanity';

export const configuratorValue = defineType({
  name: 'configuratorValue',
  title: 'Valor da opção',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Rótulo',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'value',
      title: 'Código',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'priceDelta',
      title: 'Acréscimo por unidade (R$)',
      type: 'number',
      initialValue: 0,
      validation: (rule) => rule.precision(2),
    }),
  ],
  preview: {
    select: { title: 'label', priceDelta: 'priceDelta' },
    prepare: ({ title, priceDelta }) => ({
      title,
      subtitle: typeof priceDelta === 'number' ? `R$ ${priceDelta.toFixed(2)}` : undefined,
    }),
  },
});

export const configuratorOption = defineType({
  name: 'configuratorOption',
  title: 'Opção do configurador',
  type: 'object',
  fields: [
    defineField({
      name: 'name',
      title: 'Nome',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'key',
      title: 'Chave',
      type: 'string',
      description: 'Identificador sem espaços nem acentos, como "borda".',
      validation: (rule) => rule.required().regex(/^[a-zA-Z][a-zA-Z0-9]*$/, { name: 'chave' }),
    }),
    defineField({
      name: 'required',
      title: 'Obrigatória',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'values',
      title: 'Valores',
      type: 'array',
      of: [defineArrayMember({ type: 'configuratorValue' })],
      validation: (rule) =>
        rule
          .required()
          .min(1)
          .custom((values) => {
            const codes = ((values ?? []) as { value?: string }[]).map((item) => item.value);
            return new Set(codes).size === codes.length || 'Há códigos repetidos.';
          }),
    }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'key' },
  },
});
