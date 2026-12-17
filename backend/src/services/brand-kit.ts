import { Types } from 'mongoose';
import { AdAccount,AuditLog } from '../models/index.js';
import * as repo from '../repositories/brand-kit.js';
import type { BrandKitInput } from '../validators/brand-kit.js';
import { AppError } from '../utils/errors.js';
type Context={workspace:string;user:string;requestId:string};
async function validateAccount(ctx:Context,configuration:BrandKitInput){if(configuration.accountId&&!await AdAccount.exists({_id:configuration.accountId,workspace:ctx.workspace}))throw new AppError(404,'NOT_FOUND','Account not found');}
async function audit(ctx:Context,action:string,family:string,version:number){await AuditLog.create({workspace:ctx.workspace,actor:ctx.user,requestId:ctx.requestId,action,metadata:{brandKitId:family,version}});}
export const list=repo.list;export const latest=repo.latest;export const history=repo.history;
export async function create(ctx:Context,configuration:BrandKitInput){await validateAccount(ctx,configuration);const family=new Types.ObjectId().toString();const result=await repo.insert(ctx.workspace,family,ctx.user,1,configuration);await audit(ctx,'brand_kit.created',family,1);return result;}
export async function update(ctx:Context,family:string,version:number,configuration:BrandKitInput,archive=false){const current=await repo.latest(ctx.workspace,family);if(!current)throw new AppError(404,'NOT_FOUND','Brand kit not found');if(current.archived||current.version!==version)throw new AppError(409,'BRAND_KIT_CONFLICT','Brand kit changed or was archived; reload it');await validateAccount(ctx,configuration);let result;try{result=await repo.insert(ctx.workspace,family,ctx.user,version+1,configuration,archive);}catch(error){if((error as {code?:number}).code===11000)throw new AppError(409,'BRAND_KIT_CONFLICT','Brand kit changed; reload it');throw error;}await audit(ctx,archive?'brand_kit.archived':'brand_kit.updated',family,version+1);return result;}
