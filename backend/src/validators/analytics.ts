import { z } from 'zod';
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => { const d = new Date(`${v}T00:00:00Z`); return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0,10) === v; }, 'Invalid date');
export const rangeSchema = z.object({ start: day, end: day, level: z.enum(['account','campaign','adset','ad']).default('account') }).strict().refine(v => { const days=(Date.parse(v.end)-Date.parse(v.start))/86400000; return days >= 0 && days < 90; }, 'Date range must be 1–90 days');
export type InsightRange = z.infer<typeof rangeSchema>;
