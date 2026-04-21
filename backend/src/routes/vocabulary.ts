import { Router } from 'express';
import * as ctrl from '../controllers/vocabulary.js';
import { asyncHandler, validateParams, validateQuery } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { standardLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth, standardLimiter);

router.get('/', validateQuery(ctrl.listQuerySchema), asyncHandler(ctrl.list));
router.get('/:id', validateParams(ctrl.idParamSchema), asyncHandler(ctrl.detail));

export default router;
