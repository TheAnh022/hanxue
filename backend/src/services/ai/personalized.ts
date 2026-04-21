import { callClaude } from './claude.js';
import {
  PERSONALIZED_SYSTEM_PROMPT,
  PersonalizedReply,
  PersonalizedVars,
} from './prompts/personalized.js';
import { buildPrompt } from '../../utils/sanitize.js';
import { redis, REDIS_KEYS } from '../../config/redis.js';

const CACHE_TTL_SEC = 60 * 60 * 3; // 3 giờ — per design doc

export interface PersonalizedInput {
  userId: string;
  vars: PersonalizedVars;
  forceRefresh?: boolean;
}

export async function getPersonalizedSuggestion(
  input: PersonalizedInput,
): Promise<PersonalizedReply> {
  const cacheKey = REDIS_KEYS.suggestionCache(input.userId);

  if (!input.forceRefresh) {
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as PersonalizedReply;
  }

  const system = buildPrompt(
    PERSONALIZED_SYSTEM_PROMPT,
    input.vars as unknown as Record<string, unknown>,
  );
  const payload = JSON.stringify({ action: 'suggest_plan' });
  const reply = await callClaude<PersonalizedReply>('personalized', system, payload);

  await redis.set(cacheKey, JSON.stringify(reply), 'EX', CACHE_TTL_SEC);
  return reply;
}
