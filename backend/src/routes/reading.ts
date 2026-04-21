import { Router } from 'express';
import { getArticles, getArticleById, submitQuiz } from '../controllers/reading.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/**
 * @openapi
 * /reading:
 *   get:
 *     summary: Lấy danh sách bài đọc hiểu
 *     tags: [Reading]
 *     parameters:
 *       - in: query
 *         name: hsk
 *         schema:
 *           type: integer
 *         description: Lọc theo cấp độ HSK (1-6)
 *       - in: query
 *         name: tocfl
 *         schema:
 *           type: integer
 *         description: Lọc theo cấp độ TOCFL
 *       - in: query
 *         name: topic
 *         schema:
 *           type: string
 *         description: Lọc theo chủ đề
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Danh sách bài đọc (chỉ chứa metadata)
 */
router.get('/', requireAuth, getArticles);

/**
 * @openapi
 * /reading/{id}:
 *   get:
 *     summary: Lấy chi tiết một bài đọc và câu hỏi trắc nghiệm
 *     tags: [Reading]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Chi tiết bài đọc và mảng quizzes (không chứa đáp án)
 */
router.get('/:id', requireAuth, getArticleById);

/**
 * @openapi
 * /reading/{id}/submit:
 *   post:
 *     summary: Nộp đáp án bài đọc hiểu
 *     tags: [Reading]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     quizId:
 *                       type: integer
 *                     answer:
 *                       type: string
 *     responses:
 *       200:
 *         description: Kết quả chấm điểm và đáp án đúng
 */
router.post('/:id/submit', requireAuth, submitQuiz);

export default router;
