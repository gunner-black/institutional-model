import type { SchemaTypeDefinition } from 'sanity';

import { category } from './documents/category';
import { product } from './documents/product';
import { configuratorOption, configuratorValue } from './objects/configuratorOption';
import { measures } from './objects/measures';
import { priceTier } from './objects/priceTier';
import { seo } from './objects/seo';
import { productAttributes, variant } from './objects/variant';

export const schemaTypes: SchemaTypeDefinition[] = [
  category,
  product,
  seo,
  productAttributes,
  variant,
  priceTier,
  measures,
  configuratorValue,
  configuratorOption,
];
