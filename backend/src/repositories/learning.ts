import { LearningRecord } from '../models/learning.js';
export const findLearning=(workspace:string,account:string,id:string)=>LearningRecord.findOne({_id:id,workspace,account}).lean();
export const listLearnings=(workspace:string,account:string,after?:string)=>LearningRecord.find({workspace,account,...(after?{_id:{$lt:after}}:{})}).select('-evidence').sort({_id:-1}).limit(51).lean();
export const archiveLearning=(workspace:string,account:string,id:string)=>LearningRecord.findOneAndUpdate({_id:id,workspace,account,status:'candidate'},{$set:{status:'archived'}},{new:true}).lean();
