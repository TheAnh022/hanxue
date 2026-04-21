import { Router } from 'express';
import * as ctrl from '../controllers/conversation.js';
import { AuthedRequest, requireAuth } from '../middleware/auth.js';
import { asyncHandler, validateBody, validateParams } from '../middleware/validate.js';
import { aiLimiter, standardLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth);

router.get('/scenarios', standardLimiter, asyncHandler<AuthedRequest>(ctrl.listScenarios));
router.post('/start', standardLimiter, validateBody(ctrl.startSchema), asyncHandler<AuthedRequest>(ctrl.start));
router.post(
  '/:id/message',
  aiLimiter,
  validateParams(ctrl.idParamSchema),
  validateBody(ctrl.messageSchema),
  asyncHandler<AuthedRequest>(ctrl.sendMessage),
);
router.post(
  '/:id/end',
  standardLimiter,
  validateParams(ctrl.idParamSchema),
  asyncHandler<AuthedRequest>(ctrl.end),
);

export default router;
