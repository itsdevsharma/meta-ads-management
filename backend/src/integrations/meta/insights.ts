import { z } from 'zod';
import type { MetaClient } from './client.js';
import type { InsightRange } from '../../validators/analytics.js';
import { AppError } from '../../utils/errors.js';
const numeric = z.union([z.string().regex(/^\d+(?:\.\d+)?$/),z.number()]).transform(v=>Number(v)).refine(v=>Number.isFinite(v)&&v>=0);
const action = z.object({ action_type:z.string(), value:numeric }).passthrough();
const row = z.object({ date_start:z.string(),date_stop:z.string(), account_id:z.string(),account_currency:z.string().optional(), campaign_id:z.string().optional(),campaign_name:z.string().optional(),adset_id:z.string().optional(),adset_name:z.string().optional(),ad_id:z.string().optional(),ad_name:z.string().optional(),spend:numeric.optional(),impressions:numeric.optional(),clicks:numeric.optional(),reach:numeric.optional(),unique_clicks:numeric.optional(),actions:z.array(action).optional(),action_values:z.array(action).optional() }).passthrough();
const fields='account_id,account_currency,campaign_id,campaign_name,adset_id,adset_name,ad_id,ad_name,spend,impressions,clicks,reach,unique_clicks,actions,action_values';
export async function fetchDailyInsights(client:MetaClient,externalId:string,level:InsightRange['level'],day:string,currency:string) {
 const response=await client.pages(`${externalId}/insights`,{level,fields,time_increment:'1',time_range:JSON.stringify({since:day,until:day})});
 const parsed=z.array(row).safeParse(response); if(!parsed.success) throw new AppError(502,'INSIGHTS_INVALID_RESPONSE','Meta returned invalid Insights data');
 return parsed.data.map(item=>{ if(item.date_start!==day||item.date_stop!==day||`act_${item.account_id}`!==externalId||(item.account_currency&&item.account_currency!==currency)) throw new AppError(502,'INSIGHTS_CONTEXT_MISMATCH','Meta returned unexpected Insights context'); const entityId=level==='account'?item.account_id:level==='campaign'?item.campaign_id:level==='adset'?item.adset_id:item.ad_id; if(!entityId) throw new AppError(502,'INSIGHTS_INVALID_RESPONSE','Meta returned an Insights row without an entity'); const name=level==='campaign'?item.campaign_name:level==='adset'?item.adset_name:level==='ad'?item.ad_name:undefined; return {entityId,name,spend:item.spend,impressions:item.impressions,clicks:item.clicks,reach:item.reach,uniqueClicks:item.unique_clicks,actions:item.actions,actionValues:item.action_values}; });
}
