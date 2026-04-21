import { Router } from 'express';
import * as ctrl from '../controllers/srs.js';
import { AuthedRequest, requireAuth } from '../middleware/auth.js';
import { asyncHandler, validateBody, validateQuery } from '../middleware/validate.js';
import { standardLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth, standardLimiter);

router.get('/due', validateQuery(ctrl.dueQuerySchema), asyncHandler<AuthedRequest>(ctrl.due));
router.post('/review', validateBody(ctrl.reviewSchema), asyncHandler<AuthedRequest>(ctrl.review));
router.post('/cards', validateBody(ctrl.addCardSchema), asyncHandler<AuthedRequest>(ctrl.addCard));

export default router;
