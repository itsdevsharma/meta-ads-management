import type { Request, Response, NextFunction } from 'express';
import { Membership, Workspace } from '../models/index.js';
import { listAccounts } from '../repositories/access.js';
export async function workspaces(req:Request,res:Response,next:NextFunction) { try { const memberships = await Membership.find({ user:req.auth!.userId }).populate('workspace','name').lean(); const data = memberships.filter(m => m.workspace).map(m => ({ ...m.workspace, role:m.role })); res.json({ data }); } catch(e) { next(e); } }
export async function workspace(req:Request,res:Response,next:NextFunction) { try { const data = await Workspace.findById(req.workspaceId).select('name owner').lean(); if (!data) return res.status(404).json({ error:{ code:'NOT_FOUND', message:'Workspace not found', requestId:req.requestId } }); res.json({ data:{ ...data, role:req.workspaceRole } }); } catch(e) { next(e); } }
export async function accounts(req:Request,res:Response,next:NextFunction) { try { res.json({ data:await listAccounts(String(req.workspaceId),req.auth!.userId,req.workspaceRole!) }); } catch(e) { next(e); } }
