import { Router } from 'express';
import * as ctrl from '../controllers/pronunciation.js';
import { AuthedRequest, requireAuth } from '../middleware/auth.js';
import { asyncHandler, validateBody } from '../middleware/validate.js';
import { aiLimiter, standardLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth);

router.post('/analyze', aiLimiter, validateBody(ctrl.analyzeSchema), asyncHandler<AuthedRequest>(ctrl.analyze));
router.get('/history', standardLimiter, asyncHandler<AuthedRequest>(ctrl.history));

export default router;
