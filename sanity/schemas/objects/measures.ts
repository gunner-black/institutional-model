import { defineField, defineType } from 'sanity';

export const measures = defineType({
  name: 'measures',
  title: 'Limites de medida',
  type: 'object',
  fields: [
    defineField({
      name: 'minWidth',
      title: 'Largura mínima (m)',
      type: 'number',
      validation: (rule) => rule.greaterThan(0),
    }),
    defineField({
      name: 'maxWidth',
      title: 'Largura máxima (m)',
      type: 'number',
      validation: (rule) => rule.greaterThan(0).min(rule.valueOfField('minWidth')),
    }),
    defineField({
      name: 'minLength',
      title: 'Comprimento mínimo (m)',
      type: 'number',
      validation: (rule) => rule.greaterThan(0),
    }),
    defineField({
      name: 'maxLength',
      title: 'Comprimento máximo (m)',
      type: 'number',
      validation: (rule) => rule.greaterThan(0).min(rule.valueOfField('minLength')),
    }),
  ],
});
