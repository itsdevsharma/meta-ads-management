import { CampaignDraft } from '../models/campaign-draft.js';
import type { CampaignConfiguration } from '../validators/campaign-draft.js';
import { configurationHash } from '../safety-engine/campaign-preview.js';
export async function createDraft(workspace:string,account:string,user:string,configuration:CampaignConfiguration){return CampaignDraft.create({workspace,account,createdBy:user,updatedBy:user,configuration,configurationHash:configurationHash(configuration)});}
export async function findDraft(workspace:string,account:string,id:string){return CampaignDraft.findOne({_id:id,workspace,account}).lean();}
export async function listDrafts(workspace:string,account:string,after?:string){return CampaignDraft.find({workspace,account,status:'draft',...(after?{_id:{$lt:after}}:{})}).sort({_id:-1}).limit(51).lean();}
export async function updateDraft(workspace:string,account:string,id:string,user:string,revision:number,configuration:CampaignConfiguration){return CampaignDraft.findOneAndUpdate({_id:id,workspace,account,revision,status:'draft'},{$set:{configuration,configurationHash:configurationHash(configuration),updatedBy:user},$inc:{revision:1}},{new:true,runValidators:true}).lean();}
export async function archiveDraft(workspace:string,account:string,id:string,user:string,revision:number){return CampaignDraft.findOneAndUpdate({_id:id,workspace,account,revision,status:'draft'},{$set:{status:'archived',updatedBy:user},$inc:{revision:1}},{new:true,runValidators:true}).lean();}
