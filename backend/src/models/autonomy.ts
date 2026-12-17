import mongoose,{Schema} from 'mongoose';
const policy=new Schema({workspace:{type:Schema.Types.ObjectId,ref:'Workspace',required:true},scopeKey:{type:String,required:true},account:{type:Schema.Types.ObjectId,ref:'AdAccount',default:null},version:{type:Number,required:true,min:1},createdBy:{type:Schema.Types.ObjectId,ref:'User',required:true},configuration:{type:Schema.Types.Mixed,required:true},configurationHash:{type:String,required:true}},{timestamps:true,versionKey:false});
policy.index({workspace:1,scopeKey:1,version:-1},{unique:true});
const simulation=new Schema({workspace:{type:Schema.Types.ObjectId,ref:'Workspace',required:true},account:{type:Schema.Types.ObjectId,ref:'AdAccount',required:true},createdBy:{type:Schema.Types.ObjectId,ref:'User',required:true},scenario:{type:Schema.Types.Mixed,required:true},policies:{type:Schema.Types.Mixed,required:true},result:{type:Schema.Types.Mixed,required:true}},{timestamps:true,versionKey:false});
simulation.index({workspace:1,account:1,_id:-1});
export const AutonomyPolicyVersion=mongoose.model('AutonomyPolicyVersion',policy);export const AutonomySimulation=mongoose.model('AutonomySimulation',simulation);
