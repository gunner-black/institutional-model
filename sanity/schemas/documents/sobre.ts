import { defineArrayMember, defineField, defineType } from 'sanity';

import { imageWithAlt } from '../objects/variant';

// Documento único, sem slug: a rota /sobre é fixa.
export const sobre = defineType({
  name: 'sobre',
  title: 'Sobre',
  type: 'document',
  groups: [
    { name: 'content', title: 'Conteúdo', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Título',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'history',
      title: 'História',
      type: 'array',
      of: [defineArrayMember({ type: 'block' }), imageWithAlt],
      group: 'content',
    }),
    defineField({
      name: 'values',
      title: 'Valores',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          name: 'companyValue',
          title: 'Valor',
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Título',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({ name: 'description', title: 'Descrição', type: 'text', rows: 3 }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'numbers',
      title: 'Números',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          name: 'companyNumber',
          title: 'Número',
          type: 'object',
          fields: [
            defineField({
              name: 'value',
              title: 'Valor',
              type: 'string',
              description: 'Texto livre, como "30+" ou "12 mil m²".',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'label',
              title: 'Rótulo',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: 'value', subtitle: 'label' } },
        }),
      ],
    }),
    defineField({ name: 'seo', title: 'SEO', type: 'seo', group: 'seo' }),
  ],
  preview: {
    select: { title: 'name' },
  },
});
