import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { redis } from '../config/redis.js';
import { env, isDev } from '../config/env.js';
import { AuthedRequest } from './auth.js';

const makeStore = (prefix: string) =>
  isDev ? undefined : new RedisStore({
    sendCommand: ((...args: string[]) =>
      redis.call(args[0], ...args.slice(1))) as never,
    prefix: `rl:${prefix}:`,
  });

export const standardLimiter = rateLimit({
  windowMs: 60_000,
  limit: env.RATE_LIMIT_STANDARD,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req as AuthedRequest).user?.id ?? req.ip ?? 'anon',
  store: makeStore('std'),
  message: { error: { code: 'RATE_LIMITED', message: 'Quá nhiều yêu cầu' } },
});

export const aiLimiter = rateLimit({
  windowMs: 60_000,
  limit: env.RATE_LIMIT_AI,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req as AuthedRequest).user?.id ?? req.ip ?? 'anon',
  store: makeStore('ai'),
  message: { error: { code: 'RATE_LIMITED', message: 'Quá nhiều yêu cầu AI' } },
});

export const authLimiter = rateLimit({
  windowMs: 60_000,
  limit: env.RATE_LIMIT_AUTH,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip ?? 'anon',
  store: makeStore('auth'),
  message: {
    error: { code: 'RATE_LIMITED', message: 'Quá nhiều lần thử — thử lại sau 1 phút' },
  },
});
