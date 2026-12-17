import { Membership, AdAccount } from '../models/index.js';
export async function findMembership(user: string, workspace: string) { return Membership.findOne({ user, workspace }).lean(); }
export async function listAccounts(workspace: string, user: string, role: string) { const filter = role === 'business_owner' || role === 'super_admin' ? { workspace } : { workspace, allowedUsers: user }; return AdAccount.find(filter).select('name externalId workspace metaConnection currency timezone accountStatus lastSyncedAt').lean(); }
