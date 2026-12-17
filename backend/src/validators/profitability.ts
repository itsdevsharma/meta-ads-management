import { z } from 'zod';

// All values are in the currency's minor unit; null means unavailable, never zero.
const amount = z.number().int().nonnegative().max(1_000_000_000_000).nullable();
export const profitabilityInputSchema = z.object({
  currency: z.string().regex(/^[A-Z]{3}$/),
  grossSalesMinor: amount, discountsMinor: amount, taxMinor: amount, refundsMinor: amount,
  costOfGoodsMinor: amount, fulfilmentMinor: amount, paymentFeesMinor: amount,
  otherDirectCostsMinor: amount, advertisingMinor: amount, allocatedOperatingCostsMinor: amount,
  paidConversions: z.number().int().nonnegative().max(1_000_000_000).nullable(),
}).strict().superRefine((value, ctx) => {
  const { grossSalesMinor: gross, discountsMinor: discounts, taxMinor: tax, refundsMinor: refunds } = value;
  if (gross !== null && discounts !== null && tax !== null && refunds !== null && discounts + tax + refunds > gross) {
    ctx.addIssue({ code: 'custom', message: 'Deductions cannot exceed gross sales' });
  }
});
export type ProfitabilityInput = z.infer<typeof profitabilityInputSchema>;
