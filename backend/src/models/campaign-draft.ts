import mongoose, { Schema } from 'mongoose';
const campaignDraft=new Schema({workspace:{type:Schema.Types.ObjectId,ref:'Workspace',required:true},account:{type:Schema.Types.ObjectId,ref:'AdAccount',required:true},createdBy:{type:Schema.Types.ObjectId,ref:'User',required:true},updatedBy:{type:Schema.Types.ObjectId,ref:'User',required:true},revision:{type:Number,required:true,default:1,min:1},status:{type:String,enum:['draft','archived'],required:true,default:'draft'},configuration:{type:Schema.Types.Mixed,required:true},configurationHash:{type:String,required:true}}, {timestamps:true,versionKey:false});
campaignDraft.index({workspace:1,account:1,status:1,_id:-1});
export const CampaignDraft=mongoose.model('CampaignDraft',campaignDraft);
