import { Router } from 'express';
import * as ctrl from '../controllers/suggestion.js';
import { AuthedRequest, requireAuth } from '../middleware/auth.js';
import { asyncHandler, validateQuery } from '../middleware/validate.js';
import { aiLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth, aiLimiter);
router.get('/', validateQuery(ctrl.querySchema), asyncHandler<AuthedRequest>(ctrl.suggest));

export default router;
