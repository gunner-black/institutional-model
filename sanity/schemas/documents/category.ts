import { defineField, defineType } from 'sanity';

const publishedId = (id = '') => id.replace(/^(drafts\.|versions\.[^.]+\.)/, '');

export const category = defineType({
  name: 'category',
  title: 'Categoria',
  type: 'document',
  groups: [
    { name: 'content', title: 'Conteúdo', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Nome',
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
    defineField({
      name: 'parent',
      title: 'Categoria pai',
      type: 'reference',
      group: 'content',
      to: [{ type: 'category' }],
      weak: false,
      options: {
        filter: ({ document }) => {
          const id = publishedId(document._id);
          return {
            filter: '!(_id in [$id, $draftId])',
            params: { id, draftId: `drafts.${id}` },
          };
        },
      },
      validation: (rule) =>
        rule.custom(async (value: { _ref?: string } | undefined, context) => {
          const selfId = publishedId(context.document?._id);
          const client = context
            .getClient({ apiVersion: '2026-03-01' })
            .withConfig({ perspective: 'drafts' });
          const seen = new Set<string>();
          let current = value?._ref;

          // Sobe a hierarquia para impedir ciclos indiretos (A -> B -> A).
          while (current && !seen.has(current)) {
            if (current === selfId) return 'Essa escolha cria um ciclo na hierarquia.';
            seen.add(current);
            const next: string | null = await client.fetch<string | null>(
              '*[_id == $id][0].parent._ref',
              { id: current },
            );
            current = next ?? undefined;
          }
          return true;
        }),
    }),
    defineField({
      name: 'description',
      title: 'Descrição',
      type: 'text',
      rows: 4,
      group: 'content',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'seo',
      group: 'seo',
    }),
  ],
});
