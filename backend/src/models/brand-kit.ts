import mongoose,{Schema} from 'mongoose';
const schema=new Schema({workspace:{type:Schema.Types.ObjectId,ref:'Workspace',required:true},family:{type:Schema.Types.ObjectId,required:true},version:{type:Number,required:true,min:1},createdBy:{type:Schema.Types.ObjectId,ref:'User',required:true},archived:{type:Boolean,default:false},configuration:{type:Schema.Types.Mixed,required:true}},{timestamps:true,versionKey:false});
schema.index({workspace:1,family:1,version:-1},{unique:true});
schema.index({workspace:1,createdAt:-1});
export const BrandKitVersion=mongoose.model('BrandKitVersion',schema);
