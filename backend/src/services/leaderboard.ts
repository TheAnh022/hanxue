import { redis, REDIS_KEYS } from '../config/redis.js';
import { prisma } from '../config/db.js';
import { isoWeekKey } from '../utils/week.js';

const WEEK_TTL_SEC = 60 * 60 * 24 * 14; // keep last 2 weeks

export async function addXp(userId: string, hskLevel: number, xp: number, when = new Date()) {
  if (xp <= 0) return;
  const key = REDIS_KEYS.weeklyLeaderboard(hskLevel, isoWeekKey(when));
  await redis.zincrby(key, xp, userId);
  await redis.expire(key, WEEK_TTL_SEC);
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  xp: number;
}

export async function getWeeklyLeaderboard(
  hskLevel: number,
  limit = 10,
  when = new Date(),
): Promise<LeaderboardEntry[]> {
  const key = REDIS_KEYS.weeklyLeaderboard(hskLevel, isoWeekKey(when));
  const raw = await redis.zrevrange(key, 0, limit - 1, 'WITHSCORES');
  if (raw.length === 0) return [];

  const ids: string[] = [];
  const scores: number[] = [];
  for (let i = 0; i < raw.length; i += 2) {
    ids.push(raw[i]);
    scores.push(Number(raw[i + 1]));
  }

  const users = await prisma.user.findMany({
    where: { id: { in: ids } },
    select: { id: true, displayName: true, avatarUrl: true },
  });
  const map = new Map(users.map((u) => [u.id, u]));

  return ids.map((id, idx) => {
    const u = map.get(id);
    return {
      rank: idx + 1,
      userId: id,
      displayName: u?.displayName ?? 'Người học',
      avatarUrl: u?.avatarUrl ?? null,
      xp: scores[idx],
    };
  });
}

export async function getUserRank(userId: string, hskLevel: number, when = new Date()) {
  const key = REDIS_KEYS.weeklyLeaderboard(hskLevel, isoWeekKey(when));
  const [rank, score] = await Promise.all([
    redis.zrevrank(key, userId),
    redis.zscore(key, userId),
  ]);
  return { rank: rank === null ? null : rank + 1, xp: score ? Number(score) : 0 };
}
