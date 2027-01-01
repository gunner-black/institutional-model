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
  it.each([undefined, null] as const)(
    'bloqueia %s',
    (pricingType) => {
      const result = calculatePrice({ pricingType }, { quantity: 1 });
      expect(result.issue).toMatchObject({ code: 'UNSUPPORTED_TYPE' });
    },
  );
});

describe('perMeasure', () => {
  const product: PricingProduct = {
    pricingType: 'perMeasure',
    unit: 'm2',
    basePrice: 200,
    measures: { minWidth: 0.5, maxWidth: 2, minLength: 0.5, maxLength: 3 },
  };
  const inputs = { quantity: 2, width: 1.5, length: 0.6 };

  it('calcula preço x largura x comprimento x quantidade', () => {
    const result = calculatePrice(product, inputs);
    expect(result.amount).toBe(360);
    expect(result.isEstimate).toBe(true);
    expect(result.breakdown).toMatchObject({ unitPrice: 200, quantity: 2, lineTotal: 360 });
  });

  it('aceita os próprios limites', () => {
    expect(calculatePrice(product, { quantity: 1, width: 2, length: 0.5 }).amount).toBe(200);
  });

  it.each([0, -1, Number.NaN, undefined])('recusa largura %s', (width) => {
    const result = calculatePrice(product, { ...inputs, width });
    expect(result.issue).toMatchObject({ code: 'INVALID_INPUT', field: 'width' });
  });

  it('recusa comprimento zero', () => {
    const result = calculatePrice(product, { ...inputs, length: 0 });
    expect(result.issue).toMatchObject({ code: 'INVALID_INPUT', field: 'length' });
  });

  it.each([0.4, 2.1])('acusa largura %s fora do limite', (width) => {
    const result = calculatePrice(product, { ...inputs, width });
    expect(result.issue).toMatchObject({
      code: 'OUT_OF_RANGE',
      field: 'width',
      allowedRange: { min: 0.5, max: 2 },
    });
  });

  it('não restringe quando não há limites', () => {
    const result = calculatePrice({ ...product, measures: null }, { ...inputs, width: 10 });
    expect(result.amount).toBe(2400);
  });

  it('recusa quantidade zero e produto sem preço', () => {
    const zero = calculatePrice(product, { ...inputs, quantity: 0 });
    expect(zero.issue).toMatchObject({ code: 'INVALID_INPUT', field: 'quantity' });
    const noPrice = calculatePrice({ ...product, basePrice: null }, inputs);
    expect(noPrice.issue).toMatchObject({ code: 'MISSING_PRICE' });
  });
});

describe('configurable', () => {
  const product: PricingProduct = {
    pricingType: 'configurable',
    unit: 'un',
    basePrice: 300,
    configuratorOptions: [
      { key: 'borda', required: true, values: [{ value: 'reta', priceDelta: 40 }] },
      { key: 'furo', required: false, values: [{ value: 'sim', priceDelta: 25 }] },
    ],
  };
  const inputs = { quantity: 3, selectedOptions: { borda: 'reta' } };

  it('soma os acréscimos ao preço unitário', () => {
    const result = calculatePrice(product, inputs);
    expect(result.amount).toBe(1020);
    expect(result.isEstimate).toBe(true);
    expect(result.breakdown).toMatchObject({
      unitPrice: 340,
      optionsApplied: [{ key: 'borda', value: 'reta', priceDelta: 40 }],
    });
  });

  it.each([{}, { borda: 'x' }, { borda: 'reta', outra: 'a' }] as Record<string, string>[])(
    'recusa escolhas %o',
    (selectedOptions) => {
      const result = calculatePrice(product, { quantity: 1, selectedOptions });
      expect(result.issue).toMatchObject({ code: 'INVALID_INPUT', field: 'selectedOptions' });
    },
  );

  it('recusa quantidade zero e produto sem preço', () => {
    const zero = calculatePrice(product, { ...inputs, quantity: 0 });
    expect(zero.issue).toMatchObject({ code: 'INVALID_INPUT', field: 'quantity' });
    const noPrice = calculatePrice({ ...product, basePrice: null }, inputs);
    expect(noPrice.issue).toMatchObject({ code: 'MISSING_PRICE' });
  });
});

const tiered: PricingProduct = {
  pricingType: 'tiered',
  unit: 'un',
  priceTiers: [
    { minQuantity: 50, unitPrice: 40 },
    { minQuantity: 10, unitPrice: 45 },
  ],
  variants: [{ sku: 'V', price: 999 }],
};

describe('tiered', () => {
  it.each([
    [10, 450, 10],
    [12, 540, 10],
    [50, 2000, 50],
  ])('quantidade %s', (quantity, amount, tierMinQty) => {
    const result = calculatePrice(tiered, { quantity });
    expect(result.amount).toBe(amount);
    expect(result.isEstimate).toBe(false);
    expect(result.breakdown).toMatchObject({ tierMinQty });
  });

  it('bloqueia abaixo da quantidade mínima, mesmo com minPrice', () => {
    const result = calculatePrice({ ...tiered, minPrice: 100 }, { quantity: 9 });
    expect(result.issue).toMatchObject({ code: 'BELOW_MOQ', minimumQuantity: 10 });
    expect(isBlockingIssue(result)).toBe(true);
  });

  it('ignora o preço da variante', () => {
    expect(calculatePrice(tiered, { quantity: 10, variantSku: 'V' }).amount).toBe(450);
  });

  // Linhas em objeto: o Vitest espalharia linhas em array como argumentos.
  it.each([
    { priceTiers: null },
    { priceTiers: [] },
    { priceTiers: [{ minQuantity: 10, unitPrice: null }] },
  ] as PricingProduct[])('acusa faixas %o', (override) => {
    const result = calculatePrice({ ...tiered, ...override }, { quantity: 10 });
    expect(result.issue).toMatchObject({ code: 'MISSING_PRICE' });
  });

  it('recusa quantidade zero', () => {
    const result = calculatePrice(tiered, { quantity: 0 });
    expect(result.issue).toMatchObject({ code: 'INVALID_INPUT' });
  });
});

describe('minPrice', () => {
  const perMeasure: PricingProduct = {
    pricingType: 'perMeasure',
    unit: 'm2',
    basePrice: 100,
    minPrice: 150,
    measures: { minWidth: 0.5 },
  };

  it.each<[string, PricingProduct, Parameters<typeof calculatePrice>[1]]>([
    ['fixed', { ...fixed, minPrice: 150 }, { quantity: 1 }],
    ['perMeasure', perMeasure, { quantity: 1, width: 0.5, length: 0.5 }],
    ['configurable', { pricingType: 'configurable', basePrice: 10, minPrice: 150 }, { quantity: 1 }],
    ['tiered', { ...tiered, minPrice: 500 }, { quantity: 10 }],
  ])('é o piso do total em %s', (_, product, inputs) => {
    const result = calculatePrice(product, inputs);
    expect(result.amount).toBe(product.minPrice);
    expect(result.breakdown).toMatchObject({ minPriceApplied: true, lineTotal: product.minPrice });
  });

  it('não se aplica quando o total já alcança o mínimo', () => {
    const result = calculatePrice({ ...fixed, minPrice: 150 }, { quantity: 2 });
    expect(result.amount).toBe(160);
    expect(result.breakdown).toMatchObject({ minPriceApplied: undefined });
  });

  it('não esconde erro de limite', () => {
    const result = calculatePrice(perMeasure, { quantity: 1, width: 0.1, length: 1 });
    expect(result.issue).toMatchObject({ code: 'OUT_OF_RANGE' });
  });

  it('não se aplica a onRequest', () => {
    const result = calculatePrice({ pricingType: 'onRequest', minPrice: 150 }, { quantity: 1 });
    expect(result.amount).toBeNull();
  });
});
