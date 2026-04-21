import { Router } from 'express';
import * as ctrl from '../controllers/user.js';
import { AuthedRequest, requireAuth } from '../middleware/auth.js';
import { asyncHandler, validateBody } from '../middleware/validate.js';
import { standardLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth, standardLimiter);

router.get('/me', asyncHandler<AuthedRequest>(ctrl.me));
router.patch('/me', validateBody(ctrl.updateProfileSchema), asyncHandler<AuthedRequest>(ctrl.updateProfile));
router.get('/progress', asyncHandler<AuthedRequest>(ctrl.progress));
router.get('/achievements', asyncHandler<AuthedRequest>(ctrl.achievements));

export default router;
