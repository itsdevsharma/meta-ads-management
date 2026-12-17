import { AutonomyPolicyVersion,AutonomySimulation } from '../models/autonomy.js';
import type { AutonomyPolicy } from '../validators/autonomy.js';
export const latestPolicy=(workspace:string,scopeKey:string)=>AutonomyPolicyVersion.findOne({workspace,scopeKey}).sort({version:-1}).lean();
export const policyHistory=(workspace:string,scopeKey:string)=>AutonomyPolicyVersion.find({workspace,scopeKey}).sort({version:-1}).limit(50).lean();
export async function insertPolicy(workspace:string,scopeKey:string,account:string|null,user:string,version:number,configuration:AutonomyPolicy,configurationHash:string){await AutonomyPolicyVersion.init();return AutonomyPolicyVersion.create({workspace,scopeKey,account,createdBy:user,version,configuration,configurationHash});}
export const saveSimulation=(value:{workspace:string;account:string;createdBy:string;scenario:unknown;policies:unknown;result:unknown})=>AutonomySimulation.create(value);
export const listSimulations=(workspace:string,account:string)=>AutonomySimulation.find({workspace,account}).sort({_id:-1}).limit(50).lean();
