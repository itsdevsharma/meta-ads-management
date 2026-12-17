import { z } from 'zod';
import { rangeSchema } from './analytics.js';
const period=z.object({start:z.string(),end:z.string()}).strict();
export const learningRequestSchema=z.object({baseline:period,comparison:period,maturationDays:z.number().int().min(1).max(90).default(7)}).strict().superRefine((value,ctx)=>{
 for(const p of [value.baseline,value.comparison])if(!rangeSchema.safeParse({...p,level:'account'}).success)ctx.addIssue({code:'custom',message:'Invalid period'});
 if(value.baseline.end>=value.comparison.start)ctx.addIssue({code:'custom',message:'Periods must be ordered and non-overlapping'});
 const size=(p:{start:string;end:string})=>Date.parse(p.end)-Date.parse(p.start);
 if(size(value.baseline)!==size(value.comparison))ctx.addIssue({code:'custom',message:'Periods must have equal lengths'});
});
export type LearningRequest=z.infer<typeof learningRequestSchema>;
