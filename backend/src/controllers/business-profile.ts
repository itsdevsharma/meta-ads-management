import type { Request, Response, NextFunction } from 'express';
import { businessProfileSchema } from '../validators/business-profile.js';
import * as service from '../services/business-profile.js';
export async function getProfile(req: Request, res: Response, next: NextFunction) { try { res.json({ data: await service.getBusinessProfile(String(req.workspaceId)) }); } catch (error) { next(error); } }
export async function putProfile(req: Request, res: Response, next: NextFunction) { try { const input = businessProfileSchema.parse(req.body); const data = await service.saveBusinessProfile(String(req.workspaceId), req.auth!.userId, req.requestId, input); res.json({ data }); } catch (error) { next(error); } }
