import { z } from 'zod';
const text=(max:number)=>z.string().trim().max(max).default('');
const list=(max:number,len:number)=>z.array(z.string().trim().min(1).max(len)).max(max).default([]);
export const creativeBriefSchema=z.object({title:z.string().trim().min(1).max(200),objective:text(500),product:text(300),persona:text(500),funnelStage:text(120),customerProblem:text(1000),motivation:text(1000),angle:text(500),hook:text(500),valueProposition:text(1000),benefits:list(20,500),supportingProof:text(1000),format:text(120),visualConcept:text(1000),copyDirection:text(1000),callToAction:text(200),requiredAssets:list(20,300),disclaimers:list(20,1000),testingHypothesis:text(1000),performanceObjective:text(500),brandKit:z.object({family:z.string().regex(/^[a-fA-F0-9]{24}$/),version:z.number().int().positive()}).strict().nullable().default(null)}).strict();
export const briefUpdateSchema=z.object({revision:z.number().int().positive(),configuration:creativeBriefSchema}).strict();
export type CreativeBriefInput=z.infer<typeof creativeBriefSchema>;
