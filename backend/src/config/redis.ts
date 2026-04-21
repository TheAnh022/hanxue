import Redis from 'ioredis';
import RedisMock from 'ioredis-mock';
import { env, isDev } from './env.js';
import { logger } from './logger.js';

export const redis = isDev 
  ? new RedisMock() as unknown as Redis
  : new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: true,
      retryStrategy: (times) => Math.min(times * 500, 5_000),
    });

let loggedRedisError = false;
redis.on('error', (err) => {
  if (!loggedRedisError) {
    logger.error('Redis error', { err: err.message });
    loggedRedisError = true;
  }
});
redis.on('connect', () => {
  loggedRedisError = false;
  logger.info('Redis connected');
});

export const REDIS_KEYS = {
  conversationSession: (id: string) => `conv:session:${id}`,
  weeklyLeaderboard: (hskLevel: number, weekIso: string) =>
    `lb:weekly:hsk${hskLevel}:${weekIso}`,
  suggestionCache: (userId: string) => `suggestion:${userId}`,
  loginAttempts: (email: string) => `auth:attempts:${email}`,
};
