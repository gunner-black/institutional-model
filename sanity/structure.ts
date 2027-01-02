import type { StructureResolver } from 'sanity/structure';

// O ID de cada documento único é igual ao nome do tipo.
export const singletonTypes = new Set(['settings', 'sobre']);

const singletons = [
  { type: 'settings', title: 'Configurações do site' },
  { type: 'sobre', title: 'Sobre' },
];

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Conteúdo')
    .items([
      ...singletons.map(({ type, title }) =>
        S.listItem()
          .id(type)
          .title(title)
          .child(S.document().schemaType(type).documentId(type).title(title)),
      ),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => !singletonTypes.has(item.getId() ?? '')),
    ]);
