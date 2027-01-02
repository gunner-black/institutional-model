import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';

import { schemaTypes } from './sanity/schemas';
import { singletonTypes, structure } from './sanity/structure';

// O acesso precisa ser literal para o CLI injetar os valores no bundle do Studio.
const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET;

if (!projectId || !dataset) {
  throw new Error('Defina SANITY_STUDIO_PROJECT_ID e SANITY_STUDIO_DATASET no .env');
}

// Documentos únicos não podem ser duplicados, excluídos nem despublicados.
const singletonActions = new Set(['publish', 'discardChanges', 'restore']);

export default defineConfig({
  name: 'default',
  title: 'Catálogo de Pedras',
  projectId,
  dataset,
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    templates: (prev) => prev.filter((template) => !singletonTypes.has(template.schemaType)),
  },
  document: {
    // Orçamentos só nascem pelo endpoint, que usa um _id privado.
    newDocumentOptions: (prev) =>
      prev.filter(
        (item) => item.templateId !== 'quote' && !singletonTypes.has(item.templateId),
      ),
    actions: (prev, { schemaType }) => {
      if (singletonTypes.has(schemaType)) {
        return prev.filter((item) => item.action && singletonActions.has(item.action));
      }
      return schemaType === 'quote' ? prev.filter((item) => item.action !== 'duplicate') : prev;
    },
  },
});
