import { z } from 'zod';
import { rangeSchema } from './analytics.js';
export const agentRequestSchema=z.object({accountId:z.string().regex(/^[0-9a-fA-F]{24}$/),question:z.string().trim().min(1).max(1200),start:z.string(),end:z.string()}).strict().superRefine((value,ctx)=>{if(!rangeSchema.safeParse({start:value.start,end:value.end,level:'account'}).success) ctx.addIssue({code:'custom',message:'Invalid reporting period'});});
export const outputSchema=z.object({summary:z.string().min(1).max(1200),observations:z.array(z.object({text:z.string().min(1).max(500),evidence:z.array(z.enum(['account_performance','business_profile'])).min(1).max(2)}).strict()).max(8),possibleExplanations:z.array(z.string().min(1).max(500)).max(5),limitations:z.array(z.string().min(1).max(500)).min(1).max(8),investigations:z.array(z.string().min(1).max(500)).max(5)}).strict();
export type AgentRequest=z.infer<typeof agentRequestSchema>;
export type AgentOutput=z.infer<typeof outputSchema>;
