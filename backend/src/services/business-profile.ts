import { AuditLog } from '../models/index.js';
import * as repository from '../repositories/business-profile.js';
import type { BusinessProfileInput } from '../validators/business-profile.js';
export const getBusinessProfile = repository.getBusinessProfile;
export async function saveBusinessProfile(workspace: string, user: string, requestId: string, input: BusinessProfileInput) {
  const profile = await repository.saveBusinessProfile(workspace, input);
  await AuditLog.create({ workspace, actor: user, action: 'business_profile.saved', requestId });
  return profile;
}
