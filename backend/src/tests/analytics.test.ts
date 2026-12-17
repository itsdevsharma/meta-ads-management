import { describe, expect, it, vi } from 'vitest';
import { aggregateMetrics, hasCompleteDailyCoverage } from '../services/metrics.js';
import { rangeSchema } from '../validators/analytics.js';
import { fetchDailyInsights } from '../integrations/meta/insights.js';
import type { MetaClient } from '../integrations/meta/client.js';
const context={currency:'USD',attribution:'meta_account_settings',timezone:'America/New_York'};
describe('analytics metrics',()=>{
 it('requires every distinct requested date before reporting complete coverage',()=>{expect(hasCompleteDailyCoverage([{date:'2026-01-01'},{date:'2026-01-02'}],'2026-01-01','2026-01-02')).toBe(true);expect(hasCompleteDailyCoverage([{date:'2026-01-01'},{date:'2026-01-01'}],'2026-01-01','2026-01-02')).toBe(false);expect(hasCompleteDailyCoverage([{date:'2026-01-01'},{date:'2026-01-03'}],'2026-01-01','2026-01-02')).toBe(false);});
 it('does not calculate metrics from negative or non-finite stored values',()=>{const result=aggregateMetrics([{...context,spend:-1,clicks:2,impressions:100,reach:Infinity}]);expect(result.spend).toBeNull();expect(result.cpc).toBeNull();expect(result.cpm).toBeNull();expect(result.reach).toBeNull();expect(result.frequency).toBeNull();});
 it('aggregates numerators before calculating ratios and never adds reach across days',()=>{const result=aggregateMetrics([{...context,spend:10,clicks:10,impressions:100,reach:50},{...context,spend:90,clicks:10,impressions:900,reach:500}]);expect(result.ctr).toBe(2);expect(result.cpc).toBe(5);expect(result.cpm).toBe(100);expect(result.reach).toBeNull();expect(result.frequency).toBeNull();});
 it('keeps missing values and zero-denominator ratios unavailable',()=>{const result=aggregateMetrics([{...context,spend:0,clicks:0,impressions:0}]);expect(result.spend).toBe(0);expect(result.cpc).toBeNull();expect(result.ctr).toBeNull();expect(aggregateMetrics([{...context,spend:2},{...context}]).spend).toBeNull();});
 it('rejects incompatible currencies, attribution and timezones',()=>{expect(()=>aggregateMetrics([{...context},{...context,currency:'EUR'}])).toThrow();expect(()=>aggregateMetrics([{...context},{...context,attribution:'other'}])).toThrow();expect(()=>aggregateMetrics([{...context},{...context,timezone:'UTC'}])).toThrow();});
});
describe('Insights ingestion',()=>{
 it('parses supported Meta rows without creating absent metrics',async()=>{const pages=vi.fn().mockResolvedValue([{account_id:'123',account_currency:'USD',date_start:'2026-01-01',date_stop:'2026-01-01',spend:'12.50',impressions:'100',actions:[{action_type:'purchase',value:'2'}]}]);const rows=await fetchDailyInsights({pages} as unknown as MetaClient,'act_123','account','2026-01-01','USD');expect(rows[0]?.spend).toBe(12.5);expect(rows[0]?.clicks).toBeUndefined();expect(rows[0]?.actions?.[0]?.value).toBe(2);expect(pages.mock.calls[0]?.[1]).toMatchObject({level:'account',time_increment:'1'});});
 it('rejects Meta rows from a different account',async()=>{const pages=vi.fn().mockResolvedValue([{account_id:'456',date_start:'2026-01-01',date_stop:'2026-01-01'}]);await expect(fetchDailyInsights({pages} as unknown as MetaClient,'act_123','account','2026-01-01','USD')).rejects.toMatchObject({code:'INSIGHTS_CONTEXT_MISMATCH'});});
 it('validates real dates and range limits',()=>{expect(rangeSchema.safeParse({start:'2026-02-30',end:'2026-03-01'}).success).toBe(false);expect(rangeSchema.safeParse({start:'2026-01-01',end:'2026-04-02'}).success).toBe(false);});
});
