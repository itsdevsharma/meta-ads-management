import { describe, expect, it } from 'vitest';
import { businessProfileSchema } from '../validators/business-profile.js';

describe('business profile validation', () => {
 const valid={businessName:'Example Ltd', monthlyRevenue:{currency:'USD',minimumMinor:10000,maximumMinor:20000}};
 it('accepts a profile and supplies safe defaults',()=>{const result=businessProfileSchema.parse(valid);expect(result.businessName).toBe('Example Ltd');expect(result.targetMarkets).toEqual([]);expect(result.monthlyRevenue?.minimumMinor).toBe(10000);});
 it('rejects reversed, fractional and negative revenue ranges',()=>{expect(businessProfileSchema.safeParse({...valid,monthlyRevenue:{currency:'USD',minimumMinor:101,maximumMinor:100}}).success).toBe(false);expect(businessProfileSchema.safeParse({...valid,monthlyRevenue:{currency:'USD',minimumMinor:1.5,maximumMinor:100}}).success).toBe(false);expect(businessProfileSchema.safeParse({...valid,monthlyRevenue:{currency:'USD',minimumMinor:-1,maximumMinor:100}}).success).toBe(false);});
 it('rejects unsafe URLs and invalid currencies',()=>{expect(businessProfileSchema.safeParse({...valid,websiteUrl:'javascript:alert(1)'}).success).toBe(false);expect(businessProfileSchema.safeParse({...valid,websiteUrl:'https://user:pass@example.com'}).success).toBe(false);expect(businessProfileSchema.safeParse({...valid,operatingCurrencies:['usd']}).success).toBe(false);expect(businessProfileSchema.safeParse({...valid,operatingCurrencies:['USD','USD']}).success).toBe(false);});
 it('rejects unexpected fields and oversized lists',()=>{expect(businessProfileSchema.safeParse({...valid,workspace:'other'}).success).toBe(false);expect(businessProfileSchema.safeParse({...valid,competitors:Array(101).fill('x')}).success).toBe(false);});
});
