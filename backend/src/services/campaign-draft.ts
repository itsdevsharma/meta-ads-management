import * as repo from '../repositories/campaign-draft.js';
import { AuditLog } from '../models/index.js';
import { AppError } from '../utils/errors.js';
import type { CampaignConfiguration } from '../validators/campaign-draft.js';
type Context={workspace:string;account:string;user:string;requestId:string};
async function audit(ctx:Context,action:string,draftId:string,revision:number){await AuditLog.create({workspace:ctx.workspace,actor:ctx.user,requestId:ctx.requestId,action,metadata:{accountId:ctx.account,draftId,revision}});}
export const get=repo.findDraft;export const list=repo.listDrafts;
export async function create(ctx:Context,configuration:CampaignConfiguration){const draft=await repo.createDraft(ctx.workspace,ctx.account,ctx.user,configuration);await audit(ctx,'campaign_draft.created',String(draft._id),draft.revision);return draft;}
export async function update(ctx:Context,id:string,revision:number,configuration:CampaignConfiguration){const draft=await repo.updateDraft(ctx.workspace,ctx.account,id,ctx.user,revision,configuration);if(!draft){if(!await repo.findDraft(ctx.workspace,ctx.account,id))throw new AppError(404,'NOT_FOUND','Draft not found');throw new AppError(409,'DRAFT_CONFLICT','Draft has changed or is archived; reload before editing');}await audit(ctx,'campaign_draft.updated',id,draft.revision);return draft;}
export async function archive(ctx:Context,id:string,revision:number){const draft=await repo.archiveDraft(ctx.workspace,ctx.account,id,ctx.user,revision);if(!draft){if(!await repo.findDraft(ctx.workspace,ctx.account,id))throw new AppError(404,'NOT_FOUND','Draft not found');throw new AppError(409,'DRAFT_CONFLICT','Draft has changed or is archived; reload before editing');}await audit(ctx,'campaign_draft.archived',id,draft.revision);return draft;}
