import { Router } from 'express';
import * as ctrl from '../controllers/grammar.js';
import { AuthedRequest, requireAuth } from '../middleware/auth.js';
import { asyncHandler, validateBody } from '../middleware/validate.js';
import { aiLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth, aiLimiter);
router.post('/check', validateBody(ctrl.checkSchema), asyncHandler<AuthedRequest>(ctrl.check));

export default router;
