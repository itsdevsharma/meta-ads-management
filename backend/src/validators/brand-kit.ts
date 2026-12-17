import { z } from 'zod';
const text=(max:number)=>z.string().trim().max(max).default('');
const list=(maxItems:number,maxLength:number)=>z.array(z.string().trim().min(1).max(maxLength)).max(maxItems).default([]);
const color=z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a six-digit hex color');
export const brandKitSchema=z.object({
 name:z.string().trim().min(1).max(120),description:text(2000),accountId:z.string().regex(/^[a-fA-F0-9]{24}$/).transform(v=>v.toLowerCase()).nullable().default(null),
 primaryColors:z.array(color).max(10).default([]),secondaryColors:z.array(color).max(10).default([]),typography:text(300),visualIdentity:text(1000),personality:text(500),toneOfVoice:text(500),writingStyle:text(500),designStyles:list(20,120),productPositioning:text(1000),slogans:list(20,300),approvedClaims:list(50,500),prohibitedClaims:list(50,500),competitorReferences:list(30,300),designReferences:list(30,300),disclaimers:list(30,1000),restrictions:list(30,500),
}).strict();
export const updateBrandKitSchema=z.object({version:z.number().int().positive(),configuration:brandKitSchema}).strict();
export type BrandKitInput=z.infer<typeof brandKitSchema>;
