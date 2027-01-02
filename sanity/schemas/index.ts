import type { SchemaTypeDefinition } from 'sanity';

import { category } from './documents/category';
import { post } from './documents/post';
import { product } from './documents/product';
import { quote, quoteItem, quoteOption } from './documents/quote';
import { settings } from './documents/settings';
import { sobre } from './documents/sobre';
import { configuratorOption, configuratorValue } from './objects/configuratorOption';
import { measures } from './objects/measures';
import { priceTier } from './objects/priceTier';
import { seo } from './objects/seo';
import { address, navLink, socialLink } from './objects/siteObjects';
import { productAttributes, variant } from './objects/variant';

export const schemaTypes: SchemaTypeDefinition[] = [
  category,
  product,
  post,
  quote,
  quoteItem,
  quoteOption,
  seo,
  productAttributes,
  variant,
  priceTier,
  measures,
  configuratorValue,
  configuratorOption,
  navLink,
  socialLink,
  address,
  settings,
  sobre,
];
