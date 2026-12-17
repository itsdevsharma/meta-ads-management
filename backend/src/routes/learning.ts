import { Router,type Request,type Response,type NextFunction } from 'express';
import { z } from 'zod';
import { AdAccount } from '../models/index.js';
import { requireAuth,requireWorkspace,requireRole } from '../middleware/auth.js';
import { learningRequestSchema } from '../validators/learning.js';
import { AppError } from '../utils/errors.js';
import * as service from '../services/learning.js';
const router=Router();const base='/v1/workspaces/:workspaceId/accounts/:accountId/learnings';const read=[requireAuth,requireWorkspace,requireRole('business_owner','media_buyer','analyst','viewer')];const write=[requireAuth,requireWorkspace,requireRole('business_owner')];const id=z.string().regex(/^[a-fA-F0-9]{24}$/).transform(v=>v.toLowerCase());
const wrap=(fn:(req:Request,res:Response)=>Promise<void>)=>(req:Request,res:Response,next:NextFunction)=>{void fn(req,res).catch(next);};
async function context(req:Request){const account=id.parse(req.params.accountId);const filter=req.workspaceRole==='business_owner'?{_id:account,workspace:req.workspaceId}:{_id:account,workspace:req.workspaceId,allowedUsers:req.auth!.userId};if(!await AdAccount.exists(filter))throw new AppError(404,'NOT_FOUND','Account not found');return {workspace:String(req.workspaceId),account,user:req.auth!.userId,requestId:req.requestId};}
router.get(base,...read,wrap(async(req,res)=>{const ctx=await context(req);const {after}=z.object({after:id.optional()}).strict().parse(req.query);const rows=await service.list(ctx.workspace,ctx.account,after);const items=rows.slice(0,50);res.json({data:{items,nextCursor:rows.length>50?String(items[items.length-1]?._id):null}});}));
router.post(base,...write,wrap(async(req,res)=>{const ctx=await context(req);const result=await service.createLearning(ctx,learningRequestSchema.parse(req.body));res.status(result.created?201:200).json({data:result});}));
router.get(`${base}/:learningId`,...read,wrap(async(req,res)=>{const ctx=await context(req);const item=await service.get(ctx.workspace,ctx.account,id.parse(req.params.learningId));if(!item)throw new AppError(404,'NOT_FOUND','Learning not found');res.json({data:item});}));
router.post(`${base}/:learningId/archive`,...write,wrap(async(req,res)=>{const ctx=await context(req);res.json({data:await service.archive(ctx,id.parse(req.params.learningId))});}));
export default router;
