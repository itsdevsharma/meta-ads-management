import { z } from 'zod';

const text = (max: number) => z.string().trim().max(max).default('');
const list = (max: number, length: number) => z.array(z.string().trim().min(1).max(length)).max(max).default([]);
const currency = z.string().trim().regex(/^[A-Z]{3}$/);
const website = text(2048).refine(value => {
  if (!value) return true;
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password; } catch { return false; }
}, 'Enter an HTTP or HTTPS URL without credentials');
const revenue = z.object({ currency, minimumMinor: z.number().int().min(0).max(1e12), maximumMinor: z.number().int().min(0).max(1e12) }).strict().refine(value => value.minimumMinor <= value.maximumMinor, 'Minimum cannot exceed maximum');
export const businessProfileSchema = z.object({
  businessName: z.string().trim().min(1).max(120), description:text(3000), industry:text(120), category:text(120), businessModel:text(120), websiteUrl:website, location:text(200), targetMarkets:list(50,120), operatingCurrencies:z.array(currency).max(20).default([]).refine(items=>new Set(items).size===items.length,'Currencies must be unique'), maturity:text(120), monthlyRevenue:revenue.nullable().default(null), productsServices:list(100,300), uniqueSellingPropositions:list(50,500), competitiveAdvantages:list(50,500), competitors:list(100,300),
}).strict();
export type BusinessProfileInput = z.infer<typeof businessProfileSchema>;
