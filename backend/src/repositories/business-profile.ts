import { BusinessProfile } from '../models/index.js';
import type { BusinessProfileInput } from '../validators/business-profile.js';
export async function getBusinessProfile(workspace: string) { return BusinessProfile.findOne({ workspace }).select('-workspace').lean(); }
export async function saveBusinessProfile(workspace: string, input: BusinessProfileInput) { return BusinessProfile.findOneAndUpdate({ workspace }, { $set: input, $setOnInsert: { workspace } }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }).select('-workspace').lean(); }
