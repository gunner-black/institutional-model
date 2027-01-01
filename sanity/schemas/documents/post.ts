import { defineArrayMember, defineField, defineType } from 'sanity';

import { imageWithAlt } from '../objects/variant';

export const post = defineType({
  name: 'post',
  title: 'Post',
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
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: { source: 'name' },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'excerpt', title: 'Resumo', type: 'text', rows: 3, group: 'content' }),
    defineField({
      name: 'coverImage',
      title: 'Imagem de capa',
      type: 'image',
      options: { hotspot: true },
      group: 'content',
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo',
          type: 'string',
          validation: (rule) =>
            rule.custom((value, context) => {
              const image = context.parent as { asset?: unknown } | undefined;
              return image?.asset && !value ? 'Informe o texto alternativo.' : true;
            }),
        }),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Texto',
      type: 'array',
      of: [defineArrayMember({ type: 'block' }), imageWithAlt],
      group: 'content',
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'author',
      title: 'Autor',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Data de publicação',
      type: 'datetime',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'seo', title: 'SEO', type: 'seo', group: 'seo' }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'author', media: 'coverImage' },
  },
});
