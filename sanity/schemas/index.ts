import type { SchemaTypeDefinition } from 'sanity';

import { category } from './documents/category';
import { priceTier } from './objects/priceTier';
import { seo } from './objects/seo';
import { productAttributes, variant } from './objects/variant';

export const schemaTypes: SchemaTypeDefinition[] = [
  category,
  seo,
  productAttributes,
  variant,
  priceTier,
];
