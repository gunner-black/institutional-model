import type { SchemaTypeDefinition } from 'sanity';

import { category } from './documents/category';
import { seo } from './objects/seo';

export const schemaTypes: SchemaTypeDefinition[] = [category, seo];
