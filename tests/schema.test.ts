import { describe, expect, it, vi } from 'vitest';

import { schemaTypes } from '../sanity/schemas';

// As funções define* só devolvem o objeto; o mock evita carregar o Studio nos testes.
vi.mock('sanity', () => ({
  defineType: (definition: unknown) => definition,
  defineField: (definition: unknown) => definition,
  defineArrayMember: (definition: unknown) => definition,
}));

type Context = { document: Record<string, unknown> };
type Field = {
  name: string;
  type: string;
  hidden?: (context: Context) => boolean;
  validation?: (rule: unknown) => unknown;
};
type Definition = { name: string; type: string; fields: Field[] };
type Validator = (value: unknown, context: Context) => true | string;

const definitions = schemaTypes as unknown as Definition[];

const getField = (typeName: string, fieldName: string) => {
  const field = definitions
    .find((d) => d.name === typeName)
    ?.fields.find((f) => f.name === fieldName);
  if (!field) throw new Error(`Campo ausente: ${typeName}.${fieldName}`);
  return field;
};

// Captura a função passada a rule.custom(), ignorando o restante da cadeia.
const getValidator = (typeName: string, fieldName: string): Validator => {
  let validator: Validator | undefined;
  const rule: unknown = new Proxy(
    {},
    {
      get: (_, method) => (argument: unknown) => {
        if (method === 'custom') validator = argument as Validator;
        return rule;
      },
    },
  );
  getField(typeName, fieldName).validation?.(rule);
  if (!validator) throw new Error(`Sem validação custom: ${typeName}.${fieldName}`);
  return validator;
};

const types = ['fixed', 'perMeasure', 'configurable', 'onRequest', 'tiered'];

describe('registro dos schemas', () => {
  it('tem nomes únicos e os documentos esperados', () => {
    const names = definitions.map((d) => d.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual(expect.arrayContaining(['product', 'category', 'post', 'quote']));
  });

  it.each(['product', 'category', 'post'])('%s tem slug', (typeName) => {
    expect(getField(typeName, 'slug').type).toBe('slug');
  });
});

describe('visibilidade por pricingType', () => {
  it.each([
    ['basePrice', ['fixed', 'perMeasure', 'configurable']],
    ['minPrice', ['fixed', 'perMeasure', 'configurable', 'tiered']],
    ['measures', ['perMeasure']],
    ['configuratorOptions', ['configurable']],
    ['priceTiers', ['tiered']],
  ])('%s', (fieldName, visible) => {
    const { hidden } = getField('product', fieldName);
    const shown = types.filter((pricingType) => !hidden?.({ document: { pricingType } }));
    expect(shown).toEqual(visible);
  });

  it('variant.price', () => {
    const { hidden } = getField('variant', 'price');
    const shown = types.filter((pricingType) => !hidden?.({ document: { pricingType } }));
    expect(shown).toEqual(['fixed', 'perMeasure', 'configurable']);
  });
});

describe('validações do produto', () => {
  it('exige preço base só quando o tipo usa', () => {
    const validate = getValidator('product', 'basePrice');
    expect(validate(undefined, { document: { pricingType: 'fixed' } })).not.toBe(true);
    expect(validate(undefined, { document: { pricingType: 'onRequest' } })).toBe(true);
  });

  it('exige faixas em ordem crescente', () => {
    const validate = getValidator('product', 'priceTiers');
    const context = { document: { pricingType: 'tiered' } };
    expect(validate([], context)).not.toBe(true);
    expect(validate([{ minQuantity: 10 }, { minQuantity: 10 }], context)).not.toBe(true);
    expect(validate([{ minQuantity: 1 }, { minQuantity: 10 }], context)).toBe(true);
  });

  it('recusa chaves repetidas no configurador', () => {
    const validate = getValidator('product', 'configuratorOptions');
    const context = { document: { pricingType: 'configurable' } };
    expect(validate([{ key: 'borda' }, { key: 'borda' }], context)).not.toBe(true);
  });

  it('recusa SKU repetido', () => {
    const validate = getValidator('product', 'variants');
    const context = { document: { sku: 'A' } };
    expect(validate([{ sku: 'A' }], context)).not.toBe(true);
    expect(validate([{ sku: 'A-1' }, { sku: 'A-2' }], context)).toBe(true);
  });
});
