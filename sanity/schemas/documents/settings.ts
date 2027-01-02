import { defineArrayMember, defineField, defineType } from 'sanity';

import { imageField } from '../objects/imageField';

// Documento único, sem slug. O H1 da Home é fixo no código (src/i18n/pt-BR.ts).
export const settings = defineType({
  name: 'settings',
  title: 'Configurações do site',
  type: 'document',
  groups: [
    { name: 'brand', title: 'Marca', default: true },
    { name: 'contact', title: 'Contato' },
    { name: 'menus', title: 'Menus' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Nome da empresa',
      type: 'string',
      group: 'brand',
      validation: (rule) => rule.required(),
    }),
    imageField('logo', 'Logo', { group: 'brand', required: true }),
    imageField('heroImage', 'Imagem de destaque da Home', { group: 'brand' }),
    defineField({ name: 'email', title: 'E-mail', type: 'email', group: 'contact' }),
    defineField({ name: 'phone', title: 'Telefone', type: 'string', group: 'contact' }),
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp',
      type: 'string',
      group: 'contact',
      description: 'Somente números, com país e DDD. Exemplo: 5588999999999.',
      validation: (rule) => rule.regex(/^\d{10,15}$/, { name: 'número com país e DDD' }),
    }),
    defineField({ name: 'address', title: 'Endereço', type: 'address', group: 'contact' }),
    defineField({
      name: 'socialLinks',
      title: 'Redes sociais',
      type: 'array',
      of: [defineArrayMember({ type: 'socialLink' })],
      group: 'contact',
    }),
    defineField({
      name: 'mainMenu',
      title: 'Menu principal',
      type: 'array',
      of: [defineArrayMember({ type: 'navLink' })],
      group: 'menus',
    }),
    defineField({
      name: 'footerMenu',
      title: 'Menu do rodapé',
      type: 'array',
      of: [defineArrayMember({ type: 'navLink' })],
      group: 'menus',
    }),
    defineField({
      name: 'seo',
      title: 'SEO padrão',
      type: 'seo',
      group: 'seo',
      description: 'Usado quando a página não define o próprio.',
    }),
  ],
  preview: {
    select: { title: 'name', media: 'logo' },
  },
});
