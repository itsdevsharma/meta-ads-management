import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { registerSchema, loginSchema } from '../validators/auth.js';
import { register, login, issueSession } from '../services/auth.js';
import { Session, User } from '../models/index.js';
import { AppError } from '../utils/errors.js';
const cookie = { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'strict' as const, path: '/api', maxAge: env.SESSION_TTL_DAYS * 86400000 };
export async function signup(req:Request,res:Response,next:NextFunction) { try { if (env.NODE_ENV === 'production') throw new AppError(403,'REGISTRATION_DISABLED','Registration is disabled in production'); const user = await register(registerSchema.parse(req.body),req.requestId); res.cookie('session',await issueSession(String(user._id)),cookie).status(201).json({ data: { id:user._id,name:user.name,email:user.email } }); } catch(e) { next(e); } }
export async function signin(req:Request,res:Response,next:NextFunction) { try { const input = loginSchema.parse(req.body); const user = await login(input.email,input.password); res.cookie('session',await issueSession(String(user._id)),cookie).json({ data: { id:user._id,name:user.name,email:user.email } }); } catch(e) { next(e); } }
export async function me(req:Request,res:Response,next:NextFunction) { try { const user = await User.findById(req.auth!.userId).select('name email').lean(); res.json({ data: user }); } catch(e) { next(e); } }
export async function logout(req:Request,res:Response,next:NextFunction) { try { await Session.deleteOne({ _id:req.auth!.sessionId }); res.clearCookie('session', { ...cookie, maxAge: undefined }).status(204).end(); } catch(e) { next(e); } }
