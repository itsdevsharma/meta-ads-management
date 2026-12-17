import { ResearchProfile,ResearchCompetitor,ResearchObservation } from '../models/research.js';
import type { ResearchProfileInput,CompetitorInput,ObservationInput } from '../validators/research.js';
export const profiles=(workspace:string)=>ResearchProfile.find({workspace,archived:false}).sort({_id:-1}).limit(100).lean();
export const profile=(workspace:string,id:string)=>ResearchProfile.findOne({_id:id,workspace,archived:false}).lean();
export const createProfile=(workspace:string,user:string,configuration:ResearchProfileInput)=>ResearchProfile.create({workspace,createdBy:user,updatedBy:user,configuration});
export const updateProfile=(workspace:string,user:string,id:string,revision:number,configuration:ResearchProfileInput)=>ResearchProfile.findOneAndUpdate({_id:id,workspace,revision,archived:false},{$set:{configuration,updatedBy:user},$inc:{revision:1}},{new:true,runValidators:true}).lean();
export const competitors=(workspace:string,profile:string,includeArchived=false)=>ResearchCompetitor.find({workspace,profile,...(includeArchived?{}:{archived:false})}).sort({_id:-1}).limit(100).lean();
export const competitor=(workspace:string,profile:string,id:string)=>ResearchCompetitor.findOne({_id:id,workspace,profile,archived:false}).lean();
export const competitorAny=(workspace:string,profile:string,id:string)=>ResearchCompetitor.findOne({_id:id,workspace,profile}).lean();
export const createCompetitor=(workspace:string,profile:string,user:string,configuration:CompetitorInput)=>ResearchCompetitor.create({workspace,profile,createdBy:user,updatedBy:user,configuration});
export const updateCompetitor=(workspace:string,profile:string,user:string,id:string,revision:number,configuration:CompetitorInput)=>ResearchCompetitor.findOneAndUpdate({_id:id,workspace,profile,revision,archived:false},{$set:{configuration,updatedBy:user},$inc:{revision:1}},{new:true,runValidators:true}).lean();
export const archiveCompetitor=(workspace:string,profile:string,user:string,id:string,revision:number)=>ResearchCompetitor.findOneAndUpdate({_id:id,workspace,profile,revision,archived:false},{$set:{archived:true,updatedBy:user},$inc:{revision:1}},{new:true}).lean();
export const observations=(workspace:string,profile:string,competitor:string,after?:string)=>ResearchObservation.find({workspace,profile,competitor,...(after?{_id:{$lt:after}}:{})}).sort({_id:-1}).limit(51).lean();
export async function insertObservation(workspace:string,profile:string,user:string,competitor:string,contentHash:string,configuration:ObservationInput){await ResearchObservation.init();return ResearchObservation.create({workspace,profile,competitor,createdBy:user,contentHash,configuration});}
export const findObservation=(workspace:string,profile:string,competitor:string,contentHash:string)=>ResearchObservation.findOne({workspace,profile,competitor,contentHash}).lean();
