import { Router } from 'express';
import authRouter from './auth.js';
import vocabularyRouter from './vocabulary.js';
import srsRouter from './srs.js';
import conversationRouter from './conversation.js';
import grammarRouter from './grammar.js';
import pronunciationRouter from './pronunciation.js';
import userRouter from './user.js';
import leaderboardRouter from './leaderboard.js';
import suggestionRouter from './suggestion.js';
import readingRouter from './reading.js';

const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Kiểm tra trạng thái hệ thống
 *     description: Endpoint đơn giản để kiểm tra xem server backend có đang hoạt động hay không.
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Server hoạt động bình thường
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 ts:
 *                   type: string
 *                   format: date-time
 */
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

router.use('/auth', authRouter);
router.use('/vocabulary', vocabularyRouter);
router.use('/srs', srsRouter);
router.use('/conversation', conversationRouter);
router.use('/grammar', grammarRouter);
router.use('/pronunciation', pronunciationRouter);
router.use('/user', userRouter);
router.use('/leaderboard', leaderboardRouter);
router.use('/suggestion', suggestionRouter);
router.use('/reading', readingRouter);

export default router;
