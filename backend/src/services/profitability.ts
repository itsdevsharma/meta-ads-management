import { profitabilityInputSchema, type ProfitabilityInput } from '../validators/profitability.js';

/** A calculation over supplied records; no value is inferred when a required input is absent. */
export function calculateProfitability(input: ProfitabilityInput) {
  const v = profitabilityInputSchema.parse(input);
  const missing = Object.entries(v).filter(([, value]) => value === null).map(([key]) => key);
  const subtract = (base: number | null, ...values: (number | null)[]) =>
    base === null || values.some(value => value === null) ? null : values.reduce<number>((total, value) => total - value!, base);
  // Tax is retained tax after refunds; gross includes tax and shipping collected.
  const netRevenueMinor = subtract(v.grossSalesMinor, v.discountsMinor, v.taxMinor, v.refundsMinor);
  const contributionBeforeAdsMinor = subtract(netRevenueMinor, v.costOfGoodsMinor, v.fulfilmentMinor, v.paymentFeesMinor, v.otherDirectCostsMinor);
  const contributionAfterAdsMinor = subtract(contributionBeforeAdsMinor, v.advertisingMinor);
  const estimatedOperatingProfitMinor = subtract(contributionAfterAdsMinor, v.allocatedOperatingCostsMinor);
  const count = v.paidConversions;
  const actualCpaMinor = count && v.advertisingMinor !== null ? v.advertisingMinor / count : null;
  const breakEvenCpaMinor = count && contributionBeforeAdsMinor !== null ? contributionBeforeAdsMinor / count : null;
  const breakEvenRoas = netRevenueMinor !== null && contributionBeforeAdsMinor !== null && contributionBeforeAdsMinor > 0
    ? netRevenueMinor / contributionBeforeAdsMinor : null;
  return { currency: v.currency, netRevenueMinor, contributionBeforeAdsMinor, contributionAfterAdsMinor,
    estimatedOperatingProfitMinor, actualCpaMinor, breakEvenCpaMinor, breakEvenRoas,
    dataQuality: missing.length ? 'incomplete' : 'complete_input', missing,
    note: 'Calculated from supplied amounts, not verified records. CPA uses supplied paid conversions; ratios may contain fractions of a minor unit. Operating profit is an estimate, not accounting profit.' };
}
