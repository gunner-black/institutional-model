import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';

import { schemaTypes } from './sanity/schemas';

// O acesso precisa ser literal para o CLI injetar os valores no bundle do Studio.
const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET;

if (!projectId || !dataset) {
  throw new Error('Defina SANITY_STUDIO_PROJECT_ID e SANITY_STUDIO_DATASET no .env');
}

export default defineConfig({
  name: 'default',
  title: 'Catálogo de Pedras',
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: { types: schemaTypes },
  document: {
    // Orçamentos só nascem pelo endpoint, que usa um _id privado.
    newDocumentOptions: (prev) => prev.filter((item) => item.templateId !== 'quote'),
    actions: (prev, { schemaType }) =>
      schemaType === 'quote' ? prev.filter((item) => item.action !== 'duplicate') : prev,
  },
});
