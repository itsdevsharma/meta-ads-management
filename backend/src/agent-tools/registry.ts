import { z } from 'zod';
import { AdAccount, AgentSettings, BusinessProfile, Membership, Session } from '../models/index.js';
import { DailyInsight } from '../models/analytics.js';
import { aggregateMetrics, hasCompleteDailyCoverage } from '../services/metrics.js';
import { AppError } from '../utils/errors.js';
import type { AgentRequest } from '../validators/agent.js';
import { redactSensitive } from '../safety-engine/redaction.js';
const empty=z.object({}).strict();
const profileOutput=z.object({source:z.literal('business_profile'),available:z.boolean(),data:z.object({businessName:z.string().max(120),description:z.string().max(1200).optional(),industry:z.string().max(120).optional(),category:z.string().max(120).optional(),businessModel:z.string().max(120).optional(),productsServices:z.array(z.string().max(300)).max(10)}).nullable()});
const performanceOutput=z.object({source:z.literal('account_performance'),period:z.object({start:z.string(),end:z.string()}),completeness:z.enum(['reported_each_day','incomplete']),reportedDays:z.number().int().nonnegative(),expectedDays:z.number().int().positive(),metrics:z.object({spend:z.number().nullable(),impressions:z.number().nullable(),clicks:z.number().nullable(),reach:z.number().nullable(),frequency:z.number().nullable(),ctr:z.number().nullable(),cpc:z.number().nullable(),cpm:z.number().nullable(),currency:z.string().nullable(),attribution:z.string().nullable(),timezone:z.string().nullable()}),oldestSyncAt:z.string().nullable(),limitations:z.array(z.string())});
export type ToolContext={workspace:string;account:string;user:string;session:string;request:AgentRequest};
export const toolRegistry={account_performance:{description:'Account performance for a selected period',sideEffect:'read_only'},business_profile:{description:'Limited business context',sideEffect:'read_only'}} as const;
export async function assertAgentAccess(ctx:ToolContext) {
 const [membership,session,settings,account]=await Promise.all([Membership.exists({workspace:ctx.workspace,user:ctx.user,role:'business_owner'}),Session.exists({_id:ctx.session,user:ctx.user,expiresAt:{$gt:new Date()}}),AgentSettings.exists({workspace:ctx.workspace,aiEnabled:true}),AdAccount.exists({_id:ctx.account,workspace:ctx.workspace})]);
 if(!membership||!session||!settings||!account)throw new AppError(403,'AI_ACCESS_REVOKED','AI access is unavailable');
}
export async function runTool(name:string,args:unknown,ctx:ToolContext):Promise<unknown> {
 if(!Object.hasOwn(toolRegistry,name))throw new AppError(403,'AI_TOOL_FORBIDDEN','AI tool is not allowed');empty.parse(args);
 await assertAgentAccess(ctx);
 if(name==='business_profile'){const p=await BusinessProfile.findOne({workspace:ctx.workspace}).select('businessName description industry category businessModel productsServices').lean();return profileOutput.parse({source:'business_profile',available:Boolean(p),data:p?{businessName:redactSensitive(p.businessName),description:p.description?redactSensitive(p.description).slice(0,1200):undefined,industry:p.industry?redactSensitive(p.industry):undefined,category:p.category?redactSensitive(p.category):undefined,businessModel:p.businessModel?redactSensitive(p.businessModel):undefined,productsServices:(p.productsServices??[]).slice(0,10).map(redactSensitive)}:null});}
 const rows=await DailyInsight.find({workspace:ctx.workspace,account:ctx.account,level:'account',date:{$gte:ctx.request.start,$lte:ctx.request.end}}).select('spend impressions clicks reach currency timezone attribution syncedAt date').sort({date:1}).limit(91).lean();const days=Math.floor((Date.parse(ctx.request.end)-Date.parse(ctx.request.start))/86400000)+1;const complete=hasCompleteDailyCoverage(rows,ctx.request.start,ctx.request.end);let metrics;try{metrics=aggregateMetrics(complete?rows:[]);}catch{throw new AppError(409,'INCOMPATIBLE_CONTEXT','Reporting contexts are incompatible');}return performanceOutput.parse({source:'account_performance',period:{start:ctx.request.start,end:ctx.request.end},completeness:complete?'reported_each_day':'incomplete',reportedDays:rows.length,expectedDays:days,metrics,oldestSyncAt:rows.length?rows.reduce((a,r)=>r.syncedAt<a?r.syncedAt:a,rows[0]!.syncedAt).toISOString():null,limitations:['Missing days are not zero. Daily reach cannot be added across days. Attribution settings may have changed. Recent data may change.']});
}
