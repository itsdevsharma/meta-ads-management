import bcrypt from 'bcryptjs';
import { randomBytes, createHash } from 'node:crypto';
import { User, Workspace, Membership, Session, AuditLog } from '../models/index.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
export async function issueSession(userId: string) { const token = randomBytes(32).toString('base64url'); await Session.create({ user: userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + env.SESSION_TTL_DAYS * 86400000) }); return token; }
export async function register(input: {name:string; email:string; password:string; workspaceName:string}, requestId: string) {
 const passwordHash = await bcrypt.hash(input.password, 12);
 let user;
 try { user = await User.create({ name: input.name, email: input.email, passwordHash }); } catch (err) { if ((err as {code?:number}).code === 11000) throw new AppError(409,'EMAIL_EXISTS','Email is already registered'); throw err; }
 try { const workspace = await Workspace.create({ name: input.workspaceName, owner: user._id }); await Membership.create({ workspace: workspace._id, user: user._id, role: 'business_owner' }); await AuditLog.create({ workspace: workspace._id, actor: user._id, action: 'workspace.created', requestId }); }
 catch (err) { await Membership.deleteMany({ user: user._id }); await Workspace.deleteMany({ owner: user._id }); await User.deleteOne({ _id: user._id }); throw err; }
 return user;
}
export async function login(email: string, password: string) { const user = await User.findOne({ email }).select('+passwordHash'); const valid = await bcrypt.compare(password, user?.passwordHash || '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6Ttx0pHhAMjO4QvG8ZcA8mhgBHNnK'); if (!user || !valid) throw new AppError(401,'INVALID_CREDENTIALS','Invalid email or password'); return user; }
