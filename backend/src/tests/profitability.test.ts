import { describe, expect, it } from 'vitest';
import { calculateProfitability } from '../services/profitability.js';
import { profitabilityInputSchema } from '../validators/profitability.js';
const input = { currency:'INR', grossSalesMinor:100000, discountsMinor:5000, taxMinor:10000, refundsMinor:10000, costOfGoodsMinor:25000, fulfilmentMinor:5000, paymentFeesMinor:2000, otherDirectCostsMinor:3000, advertisingMinor:10000, allocatedOperatingCostsMinor:5000, paidConversions:5 };
describe('business profitability', () => {
  it('calculates refund-adjusted contributions and break-even metrics in minor units', () => {
    expect(calculateProfitability(input)).toMatchObject({ netRevenueMinor:75000, contributionBeforeAdsMinor:40000, contributionAfterAdsMinor:30000, estimatedOperatingProfitMinor:25000, actualCpaMinor:2000, breakEvenCpaMinor:8000, breakEvenRoas:1.875, dataQuality:'complete_input' });
  });
  it('propagates missing costs without substituting zero', () => {
    const result = calculateProfitability({...input, costOfGoodsMinor:null});
    expect(result.netRevenueMinor).toBe(75000); expect(result.contributionBeforeAdsMinor).toBeNull(); expect(result.breakEvenRoas).toBeNull(); expect(result.missing).toContain('costOfGoodsMinor');
  });
  it('handles no conversions and negative contribution without inventing ratios', () => {
    const result = calculateProfitability({...input, costOfGoodsMinor:90000, paidConversions:0});
    expect(result.contributionBeforeAdsMinor).toBe(-25000); expect(result.breakEvenRoas).toBeNull(); expect(result.actualCpaMinor).toBeNull(); expect(result.breakEvenCpaMinor).toBeNull();
  });
  it('rejects fractional, unsafe, excessive and inconsistent amounts', () => {
    for (const change of [{taxMinor:0.5},{taxMinor:-1},{taxMinor:Number.MAX_SAFE_INTEGER},{refundsMinor:100001},{currency:'inr'},{extra:1}]) expect(profitabilityInputSchema.safeParse({...input,...change}).success).toBe(false);
  });
});
