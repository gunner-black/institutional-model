export type PricingType = 'fixed' | 'perMeasure' | 'configurable' | 'onRequest' | 'tiered';

export const pricingTypeOptions: { title: string; value: PricingType }[] = [
  { title: 'Preço fixo', value: 'fixed' },
  { title: 'Por medida (m²)', value: 'perMeasure' },
  { title: 'Configurável', value: 'configurable' },
  { title: 'Sob consulta', value: 'onRequest' },
  { title: 'Por faixa de quantidade', value: 'tiered' },
];

const oneOf =
  (...types: PricingType[]) =>
  (type: unknown) =>
    types.includes(type as PricingType);

// Também vale para o preço da variante.
export const showBasePrice = oneOf('fixed', 'perMeasure', 'configurable');
export const showMinPrice = (type: unknown) => type !== 'onRequest';
export const showMeasures = oneOf('perMeasure');
export const showConfiguratorOptions = oneOf('configurable');
export const showPriceTiers = oneOf('tiered');
