import { defineArrayMember, defineField, defineType } from 'sanity';

import { showBasePrice } from '../visibility';

export const imageWithAlt = defineArrayMember({
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Texto alternativo',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
  ],
});

export const productAttributes = defineType({
  name: 'productAttributes',
  title: 'Atributos',
  type: 'object',
  fields: [
    defineField({ name: 'color', title: 'Cor', type: 'string' }),
    defineField({ name: 'finish', title: 'Acabamento', type: 'string' }),
    defineField({
      name: 'thickness',
      title: 'Espessura (mm)',
      type: 'number',
      validation: (rule) => rule.greaterThan(0),
    }),
  ],
});

export const variant = defineType({
  name: 'variant',
  title: 'Variante',
  type: 'object',
  fields: [
    defineField({
      name: 'sku',
      title: 'SKU',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'price',
      title: 'Preço (R$)',
      type: 'number',
      description: 'Opcional. Quando preenchido, substitui o preço base do produto.',
      // Aqui "parent" é a própria variante; o tipo de preço está no documento.
      hidden: ({ document }) => !showBasePrice(document?.pricingType),
      validation: (rule) => rule.min(0).precision(2),
    }),
    defineField({
      name: 'stock',
      title: 'Estoque',
      type: 'number',
      validation: (rule) => rule.min(0),
    }),
    defineField({ name: 'attributes', title: 'Atributos', type: 'productAttributes' }),
    defineField({
      name: 'images',
      title: 'Imagens',
      type: 'array',
      of: [imageWithAlt],
    }),
  ],
  preview: {
    select: {
      sku: 'sku',
      color: 'attributes.color',
      finish: 'attributes.finish',
      thickness: 'attributes.thickness',
      media: 'images.0',
    },
    prepare: ({ sku, color, finish, thickness, media }) => ({
      title: sku || 'Variante sem SKU',
      subtitle: [color, finish, thickness && `${thickness} mm`].filter(Boolean).join(' · '),
      media,
    }),
  },
});
