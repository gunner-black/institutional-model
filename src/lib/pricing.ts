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

/** "Sob consulta" pode ir para o orçamento; os demais issues bloqueiam o item. */
export const isBlockingIssue = (result: PriceResult) =>
  result.issue !== undefined && result.issue.code !== 'ON_REQUEST';

export function calculatePrice(product: PricingProduct, inputs: PriceInputs): PriceResult {
  const { pricingType, unit } = product;
  const { quantity, variantSku } = inputs;

  if (pricingType !== 'fixed' && pricingType !== 'onRequest') {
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

  const unitPrice = variant?.price ?? product.basePrice;

  if (!isPositive(unitPrice)) {
    return fail({ code: 'MISSING_PRICE', field: 'basePrice', message: 'Produto sem preço.' });
  }

  const lineTotal = roundCents(unitPrice * quantity);

  return {
    amount: lineTotal,
    currency: 'BRL',
    isEstimate: false,
    breakdown: { unitPrice, quantity, lineTotal, variantSku },
  };
}
