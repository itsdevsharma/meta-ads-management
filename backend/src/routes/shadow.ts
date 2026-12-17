import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireWorkspace, requireRole } from '../middleware/auth.js';
import { AdAccount } from '../models/index.js';
import { AnalyticsSync, DailyInsight } from '../models/analytics.js';
import { AutonomySimulation } from '../models/autonomy.js';
import { AppError } from '../utils/errors.js';

export const shadowGates = [
  ['Integration', 'Verify Meta access and reconcile synchronized Roboniq orders.'],
  ['Finance', 'Match historical product costs, refunds and delivery expenses to orders.'],
  ['Tracking', 'Verify legitimate purchase events, deduplication and attribution.'],
  ['Decision quality', 'Collect owner reviews and mature outcomes for evidence-backed decisions.'],
  ['Safety', 'Verify approval enforcement, reservations, emergency controls and reconciliation.'],
  ['Operations', 'Exercise worker recovery, notification delivery and isolated backup restoration.'],
].map(([name, requirement]) => ({ name, requirement, status: 'blocked' }));

const router = Router();
router.get('/v1/workspaces/:workspaceId/accounts/:accountId/shadow', requireAuth, requireWorkspace,
  requireRole('business_owner'), async (req, res, next) => {
    try {
      const id = z.string().regex(/^[a-f0-9]{24}$/i).parse(req.params.accountId);
      const account = await AdAccount.findOne({ _id: id, workspace: req.workspaceId }).select('name currency timezone').lean();
      if (!account) throw new AppError(404, 'NOT_FOUND', 'Account not found');
      const scope = { workspace: req.workspaceId, account: account._id };
      const [coverage, latestJob, simulations] = await Promise.all([
        DailyInsight.aggregate([
          { $match: { ...scope, level: 'account', source: 'meta' } },
          { $group: { _id: '$date', lastSync: { $max: '$syncedAt' } } },
          { $group: { _id: null, days: { $sum: 1 }, first: { $min: '$_id' }, last: { $max: '$_id' }, lastSync: { $max: '$lastSync' } } },
          { $project: { _id: 0 } },
        ]),
        AnalyticsSync.findOne(scope).sort({ createdAt: -1 }).select('status start end level errorCode').lean(),
        AutonomySimulation.countDocuments(scope),
      ]);
      res.set('Cache-Control', 'no-store').json({ data: {
        mode: 'simulation_only', liveExecution: false, phase15Eligible: false, gates: shadowGates,
        coverage: coverage[0] ?? null, latestJob, ownerSimulations: simulations,
      } });
    } catch (error) { next(error); }
  });
export default router;
