import { Router } from 'express';
import * as ctrl from '../controllers/leaderboard.js';
import { AuthedRequest, requireAuth } from '../middleware/auth.js';
import { asyncHandler, validateQuery } from '../middleware/validate.js';
import { standardLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth, standardLimiter);

router.get('/weekly', validateQuery(ctrl.weeklyQuerySchema), asyncHandler<AuthedRequest>(ctrl.weekly));

export default router;
