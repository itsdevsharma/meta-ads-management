import mongoose,{Schema} from 'mongoose';
const schema=new Schema({workspace:{type:Schema.Types.ObjectId,ref:'Workspace',required:true},account:{type:Schema.Types.ObjectId,ref:'AdAccount',required:true},createdBy:{type:Schema.Types.ObjectId,ref:'User',required:true},category:{type:String,required:true,enum:['account_performance_comparison']},status:{type:String,required:true,enum:['candidate','archived'],default:'candidate'},dataQuality:{type:String,required:true,enum:['partially_reliable']},confidence:{type:String,required:true,enum:['insufficient']},evidenceHash:{type:String,required:true},evaluation:{type:Schema.Types.Mixed,required:true},evidence:{type:Schema.Types.Mixed,required:true}},{timestamps:true,versionKey:false});
schema.index({workspace:1,account:1,evidenceHash:1},{unique:true});
schema.index({workspace:1,account:1,_id:-1});
export const LearningRecord=mongoose.model('LearningRecord',schema);
