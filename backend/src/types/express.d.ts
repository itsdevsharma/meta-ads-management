import type { Types } from 'mongoose';
declare global { namespace Express { interface Request { requestId: string; auth?: { userId: string; sessionId: string; isSuperAdmin: boolean }; workspaceRole?: string; workspaceId?: Types.ObjectId; } } }
export {};
