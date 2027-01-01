import { defineArrayMember, defineField, defineType } from 'sanity';

import { imageWithAlt } from '../objects/variant';
import {
  pricingTypeOptions,
  showBasePrice,
  showConfiguratorOptions,
  showMeasures,
  showMinPrice,
  showPriceTiers,
} from '../visibility';

const hasDuplicates = (items: unknown[]) => new Set(items).size !== items.length;

export const product = defineType({
  name: 'product',
  title: 'Produto',
  type: 'document',
  groups: [
    { name: 'content', title: 'Conteúdo', default: true },
    { name: 'pricing', title: 'Preço' },
    { name: 'inventory', title: 'Variantes e estoque' },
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
      name: 'sku',
      title: 'SKU',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'description', title: 'Descrição', type: 'text', rows: 5, group: 'content' }),
    defineField({
      name: 'category',
      title: 'Categoria',
      type: 'reference',
      to: [{ type: 'category' }],
      weak: false,
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'images',
      title: 'Imagens',
      type: 'array',
      of: [imageWithAlt],
      group: 'content',
    }),
    defineField({
      name: 'datasheet',
      title: 'Ficha técnica (PDF)',
      type: 'file',
      options: { accept: 'application/pdf' },
      group: 'content',
    }),
    defineField({
      name: 'attributes',
      title: 'Atributos',
      type: 'productAttributes',
      group: 'content',
    }),
    defineField({
      name: 'pricingType',
      title: 'Tipo de preço',
      type: 'string',
      options: { list: pricingTypeOptions },
      group: 'pricing',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'unit',
      title: 'Unidade de venda',
      type: 'string',
      options: {
        list: [
          { title: 'Unidade', value: 'un' },
          { title: 'Metro quadrado', value: 'm2' },
          { title: 'Metro linear', value: 'm' },
          { title: 'Metro cúbico', value: 'm3' },
          { title: 'Tonelada', value: 't' },
        ],
      },
      group: 'pricing',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'basePrice',
      title: 'Preço base (R$)',
      type: 'number',
      group: 'pricing',
      hidden: ({ document }) => !showBasePrice(document?.pricingType),
      validation: (rule) =>
        rule
          .greaterThan(0)
          .precision(2)
          .custom((value, context) =>
            showBasePrice(context.document?.pricingType) && value === undefined
              ? 'Informe o preço base.'
              : true,
          ),
    }),
    defineField({
      name: 'minPrice',
      title: 'Preço mínimo (R$)',
      type: 'number',
      group: 'pricing',
      hidden: ({ document }) => !showMinPrice(document?.pricingType),
      validation: (rule) => rule.min(0).precision(2),
    }),
    defineField({
      name: 'measures',
      title: 'Limites de medida',
      type: 'measures',
      group: 'pricing',
      hidden: ({ document }) => !showMeasures(document?.pricingType),
    }),
    defineField({
      name: 'configuratorOptions',
      title: 'Opções do configurador',
      type: 'array',
      of: [defineArrayMember({ type: 'configuratorOption' })],
      group: 'pricing',
      hidden: ({ document }) => !showConfiguratorOptions(document?.pricingType),
      validation: (rule) =>
        rule.custom((value, context) => {
          if (!showConfiguratorOptions(context.document?.pricingType)) return true;
          const options = (value ?? []) as { key?: string }[];
          if (options.length === 0) return 'Adicione ao menos uma opção.';
          return !hasDuplicates(options.map((o) => o.key)) || 'Há chaves repetidas.';
        }),
    }),
    defineField({
      name: 'priceTiers',
      title: 'Faixas de preço',
      type: 'array',
      of: [defineArrayMember({ type: 'priceTier' })],
      group: 'pricing',
      hidden: ({ document }) => !showPriceTiers(document?.pricingType),
      validation: (rule) =>
        rule.custom((value, context) => {
          if (!showPriceTiers(context.document?.pricingType)) return true;
          const tiers = (value ?? []) as { minQuantity?: number }[];
          if (tiers.length === 0) return 'Adicione ao menos uma faixa.';
          const ascending = tiers.every(
            (tier, i) => i === 0 || (tier.minQuantity ?? 0) > (tiers[i - 1].minQuantity ?? 0),
          );
          return ascending || 'Ordene por quantidade mínima crescente, sem repetir.';
        }),
    }),
    defineField({
      name: 'variants',
      title: 'Variantes',
      type: 'array',
      of: [defineArrayMember({ type: 'variant' })],
      group: 'inventory',
      validation: (rule) =>
        rule.custom((value, context) => {
          const skus = ((value ?? []) as { sku?: string }[]).map((v) => v.sku);
          return (
            !hasDuplicates([context.document?.sku, ...skus]) ||
            'Os SKUs das variantes não podem se repetir nem igualar o do produto.'
          );
        }),
    }),
    defineField({
      name: 'stock',
      title: 'Estoque',
      type: 'number',
      description: 'Usado quando o produto não tem variantes.',
      group: 'inventory',
      validation: (rule) => rule.min(0),
    }),
    defineField({ name: 'seo', title: 'SEO', type: 'seo', group: 'seo' }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'sku', media: 'images.0' },
  },
});
