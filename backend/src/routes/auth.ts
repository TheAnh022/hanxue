import { Router } from 'express';
import * as ctrl from '../controllers/auth.js';
import { asyncHandler, validateBody } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/register', authLimiter, validateBody(ctrl.registerSchema), asyncHandler(ctrl.register));
/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Đăng nhập
 *     description: Đăng nhập vào hệ thống và nhận access token + refresh token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: P@ssw0rd123
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 *       400:
 *         description: Dữ liệu không hợp lệ
 *       401:
 *         description: Sai email hoặc mật khẩu
 */
router.post('/login', authLimiter, validateBody(ctrl.loginSchema), asyncHandler(ctrl.login));
router.post('/refresh', validateBody(ctrl.refreshSchema), asyncHandler(ctrl.refresh));
router.post('/logout', validateBody(ctrl.refreshSchema), asyncHandler(ctrl.logout));

export default router;
