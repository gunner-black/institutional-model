import { describe, expect, it } from 'vitest';

import { calculatePrice, isBlockingIssue, type PricingProduct } from '../src/lib/pricing';

const fixed: PricingProduct = {
  sku: 'P1',
  pricingType: 'fixed',
  unit: 'un',
  basePrice: 80,
  variants: [
    { sku: 'P1-A', price: 95 },
    { sku: 'P1-B', price: null },
    { sku: 'P1-C', price: 0 },
  ],
};

describe('fixed', () => {
  it('multiplica o preço base pela quantidade', () => {
    const result = calculatePrice(fixed, { quantity: 5 });
    expect(result.amount).toBe(400);
    expect(result.isEstimate).toBe(false);
    expect(result.breakdown).toMatchObject({ unitPrice: 80, quantity: 5, lineTotal: 400 });
  });

  it('usa o preço da variante', () => {
    const result = calculatePrice(fixed, { quantity: 2, variantSku: 'P1-A' });
    expect(result.amount).toBe(190);
    expect(result.breakdown).toMatchObject({ variantSku: 'P1-A' });
  });

  it('usa o preço base se a variante não tem preço', () => {
    expect(calculatePrice(fixed, { quantity: 1, variantSku: 'P1-B' }).amount).toBe(80);
  });

  it('arredonda o total em centavos', () => {
    const product: PricingProduct = { pricingType: 'fixed', unit: 'm2', basePrice: 0.67 };
    expect(calculatePrice(product, { quantity: 1.5 }).amount).toBe(1.01);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY, 1.5])('recusa quantidade %s', (quantity) => {
    const result = calculatePrice(fixed, { quantity });
    expect(result.amount).toBeNull();
    expect(result.issue).toMatchObject({ code: 'INVALID_INPUT', field: 'quantity' });
    expect(isBlockingIssue(result)).toBe(true);
  });

  it.each([undefined, null, 0])('acusa produto sem preço (%s)', (basePrice) => {
    const result = calculatePrice({ ...fixed, basePrice }, { quantity: 1 });
    expect(result.issue).toMatchObject({ code: 'MISSING_PRICE' });
    expect(result.breakdown).toBeNull();
  });

  it('acusa variante com preço zero', () => {
    const result = calculatePrice(fixed, { quantity: 1, variantSku: 'P1-C' });
    expect(result.issue).toMatchObject({ code: 'MISSING_PRICE' });
  });

  it('recusa variante inexistente sem cair no preço base', () => {
    const result = calculatePrice(fixed, { quantity: 1, variantSku: 'X' });
    expect(result.issue).toMatchObject({ code: 'INVALID_INPUT', field: 'variantSku' });
  });
});

describe('onRequest', () => {
  const product: PricingProduct = { pricingType: 'onRequest', unit: 'm2' };

  it('não calcula e não bloqueia o orçamento', () => {
    const result = calculatePrice(product, { quantity: 10 });
    expect(result.amount).toBeNull();
    expect(result.isEstimate).toBe(false);
    expect(result.issue).toMatchObject({ code: 'ON_REQUEST' });
    expect(isBlockingIssue(result)).toBe(false);
  });

  it('ainda valida a quantidade', () => {
    expect(isBlockingIssue(calculatePrice(product, { quantity: 0 }))).toBe(true);
  });
});

describe('tipo não suportado', () => {
  it.each([undefined, null, 'perMeasure', 'configurable', 'tiered'] as const)(
    'bloqueia %s',
    (pricingType) => {
      const result = calculatePrice({ pricingType }, { quantity: 1 });
      expect(result.issue).toMatchObject({ code: 'UNSUPPORTED_TYPE' });
    },
  );
});
