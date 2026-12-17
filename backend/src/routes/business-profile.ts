import { Router } from 'express';
import { requireAuth, requireRole, requireWorkspace } from '../middleware/auth.js';
import { getProfile, putProfile } from '../controllers/business-profile.js';
const router = Router();
const access = [requireAuth, requireWorkspace, requireRole('business_owner', 'super_admin')];
router.get('/v1/workspaces/:workspaceId/business-profile', ...access, getProfile);
router.put('/v1/workspaces/:workspaceId/business-profile', ...access, putProfile);
export default router;
