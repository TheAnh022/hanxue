import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';
import { Unauthorized } from '../utils/errors.js';

export interface AuthedRequest extends Request {
  user: { id: string; email: string };
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw Unauthorized('Thiếu Bearer token');
  }
  const token = header.slice(7).trim();
  try {
    const payload = verifyAccessToken(token);
    (req as AuthedRequest).user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    throw Unauthorized('Token không hợp lệ hoặc đã hết hạn');
  }
}
