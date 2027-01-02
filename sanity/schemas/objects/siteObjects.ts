import { defineField, defineType } from 'sanity';

export const navLink = defineType({
  name: 'navLink',
  title: 'Link de menu',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Rótulo',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      title: 'Destino',
      type: 'string',
      description: 'Caminho interno, como "/portfolio", ou endereço completo com https://.',
      validation: (rule) =>
        rule.required().custom((value) => {
          // "//dominio" seria um link externo disfarçado de caminho interno.
          if (!value || /^(\/(?!\/)|https:\/\/)/.test(value)) return true;
          return 'Comece com "/" ou "https://".';
        }),
    }),
  ],
  preview: { select: { title: 'label', subtitle: 'href' } },
});

export const socialLink = defineType({
  name: 'socialLink',
  title: 'Rede social',
  type: 'object',
  fields: [
    defineField({
      name: 'platform',
      title: 'Rede',
      type: 'string',
      options: {
        list: [
          { title: 'Instagram', value: 'instagram' },
          { title: 'Facebook', value: 'facebook' },
          { title: 'LinkedIn', value: 'linkedin' },
          { title: 'YouTube', value: 'youtube' },
          { title: 'Pinterest', value: 'pinterest' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'url',
      title: 'Endereço do perfil',
      type: 'url',
      validation: (rule) => rule.required().uri({ scheme: ['https'] }),
    }),
  ],
  preview: { select: { title: 'platform', subtitle: 'url' } },
});

export const address = defineType({
  name: 'address',
  title: 'Endereço',
  type: 'object',
  fields: [
    defineField({ name: 'street', title: 'Rua, número e bairro', type: 'string' }),
    defineField({ name: 'city', title: 'Cidade', type: 'string' }),
    defineField({
      name: 'state',
      title: 'UF',
      type: 'string',
      validation: (rule) => rule.regex(/^[A-Z]{2}$/, { name: 'UF' }),
    }),
    defineField({
      name: 'postalCode',
      title: 'CEP',
      type: 'string',
      validation: (rule) => rule.regex(/^\d{5}-?\d{3}$/, { name: 'CEP' }),
    }),
  ],
});
