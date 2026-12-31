import { defineField, defineType } from 'sanity';

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Meta título',
      type: 'string',
      validation: (rule) => rule.max(60).warning('Acima de 60 caracteres pode ser cortado na busca.'),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta descrição',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(160).warning('Acima de 160 caracteres pode ser cortada na busca.'),
    }),
    defineField({
      name: 'ogImage',
      title: 'Imagem de compartilhamento',
      type: 'image',
      options: { hotspot: true },
    }),
  ],
});
