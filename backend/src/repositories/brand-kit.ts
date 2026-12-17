import { Types } from 'mongoose';
import { BrandKitVersion } from '../models/brand-kit.js';
import type { BrandKitInput } from '../validators/brand-kit.js';
export const latest=(workspace:string,family:string)=>BrandKitVersion.findOne({workspace,family}).sort({version:-1}).lean();
export const history=(workspace:string,family:string)=>BrandKitVersion.find({workspace,family}).sort({version:-1}).limit(100).lean();
export async function list(workspace:string){return BrandKitVersion.aggregate([{$match:{workspace:new Types.ObjectId(workspace)}},{$sort:{family:1,version:-1}},{$group:{_id:'$family',latest:{$first:'$$ROOT'}}},{$replaceRoot:{newRoot:'$latest'}},{$match:{archived:false}},{$sort:{updatedAt:-1}},{$limit:100}]);}
export async function insert(workspace:string,family:string,user:string,version:number,configuration:BrandKitInput,archived=false){await BrandKitVersion.init();return BrandKitVersion.create({workspace,family,createdBy:user,version,configuration,archived});}
