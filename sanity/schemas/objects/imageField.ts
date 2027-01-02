import { defineField } from 'sanity';

type ImageFieldOptions = { group?: string; required?: boolean };

/** Campo de imagem única, com texto alternativo obrigatório quando há imagem. */
export const imageField = (
  name: string,
  title: string,
  { group, required = false }: ImageFieldOptions = {},
) =>
  defineField({
    name,
    title,
    type: 'image',
    group,
    options: { hotspot: true },
    validation: (rule) => (required ? rule.required() : rule),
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
  });
