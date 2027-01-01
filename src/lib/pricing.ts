import type { Product } from '../sanity/types';

// GROQ devolve null em campos vazios; o TypeGen marca os mesmos campos como opcionais.
type Nullish<T> = { [K in keyof T]?: T[K] | null };
type Item<T> = NonNullable<T> extends (infer U)[] ? U : never;

type Variant = Item<Product['variants']>;
type Tier = Item<Product['priceTiers']>;
type Option = Item<Product['configuratorOptions']>;
type OptionValue = Item<Option['values']>;
type Measures = NonNullable<Product['measures']>;

export type PricingProduct = Nullish<
  Pick<Product, 'sku' | 'pricingType' | 'unit' | 'basePrice' | 'minPrice'>
> & {
  measures?: Nullish<
    Pick<Measures, 'minWidth' | 'maxWidth' | 'minLength' | 'maxLength'>
  > | null;
  configuratorOptions?:
    | (Nullish<Pick<Option, 'key' | 'required'>> & {
        values?: Nullish<Pick<OptionValue, 'value' | 'priceDelta'>>[] | null;
      })[]
    | null;
  priceTiers?: Nullish<Pick<Tier, 'minQuantity' | 'unitPrice'>>[] | null;
  variants?: Nullish<Pick<Variant, 'sku' | 'price'>>[] | null;
};

export type PriceInputs = {
  quantity: number;
  width?: number;
  length?: number;
  selectedOptions?: Record<string, string>;
  variantSku?: string;
};

export type PriceIssueCode =
  | 'ON_REQUEST'
  | 'BELOW_MOQ'
  | 'OUT_OF_RANGE'
  | 'INVALID_INPUT'
  | 'MISSING_PRICE'
  | 'UNSUPPORTED_TYPE';

export type PriceIssue = {
  code: PriceIssueCode;
  message: string;
  field?: keyof PriceInputs | 'basePrice' | 'pricingType';
  minimumQuantity?: number;
  allowedRange?: { min?: number; max?: number };
};

export type PriceBreakdown = {
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  variantSku?: string;
  tierMinQty?: number;
  minPriceApplied?: boolean;
  optionsApplied?: { key: string; value: string; priceDelta: number }[];
};

export type PriceResult = { currency: 'BRL'; isEstimate: boolean } & (
  | { amount: number; breakdown: PriceBreakdown; issue?: undefined }
  | { amount: null; breakdown: null; issue: PriceIssue }
);

const fail = (issue: PriceIssue): PriceResult => ({
  amount: null,
  currency: 'BRL',
  isEstimate: false,
  breakdown: null,
  issue,
});

const isPositive = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

// toFixed remove o resíduo binário antes do arredondamento (1.005 -> 1.01).
const roundCents = (value: number) => Math.round(Number((value * 100).toFixed(6))) / 100;

type Measure = 'width' | 'length';

// Limites são inclusivos; limite vazio significa sem restrição.
function checkMeasure(
  field: Measure,
  value: number | undefined,
  min?: number | null,
  max?: number | null,
): PriceIssue | undefined {
  const label = field === 'width' ? 'largura' : 'comprimento';

  if (!isPositive(value)) {
    return { code: 'INVALID_INPUT', field, message: `Informe ${label} maior que zero.` };
  }

  if ((min != null && value < min) || (max != null && value > max)) {
    return {
      code: 'OUT_OF_RANGE',
      field,
      message: `Medida de ${label} fora do limite do produto.`,
      allowedRange: { min: min ?? undefined, max: max ?? undefined },
    };
  }

  return undefined;
}

type AppliedOption = NonNullable<PriceBreakdown['optionsApplied']>[number];

function applyOptions(
  options: NonNullable<PricingProduct['configuratorOptions']>,
  selected: Record<string, string>,
): { applied: AppliedOption[] } | { error: string } {
  const known = new Set(options.map((option) => option.key));
  if (Object.keys(selected).some((key) => !known.has(key))) return { error: 'Opção desconhecida.' };

  const applied: AppliedOption[] = [];

  for (const { key, required, values } of options) {
    if (!key) continue;
    // hasOwn evita ler propriedades herdadas, como "constructor".
    const value = Object.hasOwn(selected, key) ? selected[key] : undefined;

    if (value === undefined) {
      if (required !== false) return { error: `Escolha a opção obrigatória "${key}".` };
      continue;
    }

    const match = values?.find((item) => item.value === value);
    if (!match) return { error: `Valor inválido para a opção "${key}".` };
    applied.push({ key, value, priceDelta: match.priceDelta ?? 0 });
  }

  return { applied };
}

/** "Sob consulta" pode ir para o orçamento; os demais issues bloqueiam o item. */
export const isBlockingIssue = (result: PriceResult) =>
  result.issue !== undefined && result.issue.code !== 'ON_REQUEST';

const supportedTypes: readonly NonNullable<PricingProduct['pricingType']>[] = [
  'fixed',
  'perMeasure',
  'configurable',
  'onRequest',
  'tiered',
];

function findTier(
  tiers: NonNullable<PricingProduct['priceTiers']>,
  quantity: number,
): { unitPrice: number; minQuantity: number } | { issue: PriceIssue } {
  const valid: { unitPrice: number; minQuantity: number }[] = [];

  for (const { unitPrice, minQuantity } of tiers) {
    if (isPositive(unitPrice) && isPositive(minQuantity)) valid.push({ unitPrice, minQuantity });
  }

  // Uma faixa incompleta não pode ser ignorada: cobraria o preço de outra.
  if (valid.length === 0 || valid.length !== tiers.length) {
    return { issue: { code: 'MISSING_PRICE', message: 'Faixas de preço incompletas.' } };
  }

  // Não confia na ordem recebida.
  valid.sort((a, b) => a.minQuantity - b.minQuantity);
  const tier = valid.filter((item) => item.minQuantity <= quantity).at(-1);

  if (!tier) {
    const minimumQuantity = valid[0]!.minQuantity;
    return {
      issue: {
        code: 'BELOW_MOQ',
        field: 'quantity',
        message: `A quantidade mínima é ${minimumQuantity}.`,
        minimumQuantity,
      },
    };
  }

  return tier;
}

export function calculatePrice(product: PricingProduct, inputs: PriceInputs): PriceResult {
  const { pricingType, unit, minPrice } = product;
  const { quantity, variantSku } = inputs;

  if (!pricingType || !supportedTypes.includes(pricingType)) {
    return fail({
      code: 'UNSUPPORTED_TYPE',
      field: 'pricingType',
      message: 'Tipo de preço não suportado.',
    });
  }

  if (!isPositive(quantity) || (unit === 'un' && !Number.isInteger(quantity))) {
    return fail({
      code: 'INVALID_INPUT',
      field: 'quantity',
      message:
        unit === 'un'
          ? 'Informe uma quantidade inteira maior que zero.'
          : 'Informe uma quantidade maior que zero.',
    });
  }

  const variant =
    variantSku === undefined
      ? undefined
      : product.variants?.find((item) => item.sku === variantSku);

  if (variantSku !== undefined && !variant) {
    return fail({ code: 'INVALID_INPUT', field: 'variantSku', message: 'Variante não encontrada.' });
  }

  if (pricingType === 'onRequest') {
    return fail({ code: 'ON_REQUEST', message: 'Preço sob consulta.' });
  }

  let unitPrice: number;
  let area = 1;
  let tierMinQty: number | undefined;
  let optionsApplied: AppliedOption[] | undefined;

  if (pricingType === 'tiered') {
    // Na v1 as faixas são do produto; o preço da variante é ignorado.
    const tier = findTier(product.priceTiers ?? [], quantity);
    if ('issue' in tier) return fail(tier.issue);
    unitPrice = tier.unitPrice;
    tierMinQty = tier.minQuantity;
  } else {
    const basePrice = variant?.price ?? product.basePrice;

    if (!isPositive(basePrice)) {
      return fail({ code: 'MISSING_PRICE', field: 'basePrice', message: 'Produto sem preço.' });
    }
    unitPrice = basePrice;
  }

  if (pricingType === 'perMeasure') {
    const { width, length } = inputs;
    const { minWidth, maxWidth, minLength, maxLength } = product.measures ?? {};
    const issue =
      checkMeasure('width', width, minWidth, maxWidth) ??
      checkMeasure('length', length, minLength, maxLength);
    if (issue) return fail(issue);
    area = (width as number) * (length as number);
  }

  if (pricingType === 'configurable') {
    const result = applyOptions(product.configuratorOptions ?? [], inputs.selectedOptions ?? {});
    if ('error' in result) {
      return fail({ code: 'INVALID_INPUT', field: 'selectedOptions', message: result.error });
    }
    optionsApplied = result.applied;
    unitPrice = roundCents(optionsApplied.reduce((sum, o) => sum + o.priceDelta, unitPrice));

    // Acréscimos negativos não podem zerar o preço.
    if (!isPositive(unitPrice)) {
      return fail({ code: 'MISSING_PRICE', field: 'basePrice', message: 'Produto sem preço válido.' });
    }
  }

  let total = unitPrice * area * quantity;

  // minPrice é o piso do total do item, aplicado antes do arredondamento.
  const minPriceApplied = isPositive(minPrice) && Number(total.toFixed(6)) < minPrice;
  if (minPriceApplied) total = minPrice;

  const lineTotal = roundCents(total);

  return {
    amount: lineTotal,
    currency: 'BRL',
    isEstimate: pricingType === 'perMeasure' || pricingType === 'configurable',
    breakdown: {
      unitPrice,
      quantity,
      lineTotal,
      variantSku,
      tierMinQty,
      minPriceApplied: minPriceApplied || undefined,
      optionsApplied,
    },
  };
}
