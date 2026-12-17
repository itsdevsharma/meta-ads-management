import { Router } from 'express';
import { requireAuth, requireRole, requireWorkspace } from '../middleware/auth.js';
import { calculateProfitability } from '../services/profitability.js';
import { profitabilityInputSchema } from '../validators/profitability.js';

const router = Router();
router.post('/v1/workspaces/:workspaceId/business-intelligence/profitability/calculate',
  requireAuth, requireWorkspace, requireRole('business_owner', 'super_admin'), (req, res, next) => {
    try { res.json({ data: calculateProfitability(profitabilityInputSchema.parse(req.body)) }); }
    catch (error) { next(error); }
  });
export default router;
