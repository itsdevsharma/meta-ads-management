import { z } from 'zod';
export const actionTypes=['INCREASE_BUDGET','DECREASE_BUDGET'] as const;
const money=z.number().int().min(0).max(1000000000000);
export const autonomyPolicySchema=z.object({maximumLevel:z.number().int().min(0).max(4),allowedActions:z.array(z.enum(actionTypes)).max(2).refine(a=>new Set(a).size===a.length,'Duplicate action'),currency:z.string().regex(/^[A-Z]{3}$/),maximumBudgetMinor:money,maximumIncreaseBps:z.number().int().min(0).max(10000),expiresAt:z.iso.datetime({offset:true}),emergencyStop:z.boolean()}).strict();
export const savePolicySchema=z.object({version:z.number().int().min(0),configuration:autonomyPolicySchema}).strict();
export const scenarioSchema=z.object({action:z.enum(actionTypes),requestedLevel:z.number().int().min(0).max(4),currency:z.string().regex(/^[A-Z]{3}$/),currentBudgetMinor:money,proposedBudgetMinor:money}).strict();
export type AutonomyPolicy=z.infer<typeof autonomyPolicySchema>;
export type AutonomyScenario=z.infer<typeof scenarioSchema>;
