import { prisma } from '../config/db.js';

interface Criteria {
  type: 'streak' | 'chars_written' | 'vocab_mastered_hsk' | 'conversation_completed';
  value: number;
}

/**
 * Re-evaluate achievement progress for a user. Idempotent — only inserts
 * UserAchievement rows when criteria first satisfied.
 */
export async function evaluateAchievements(userId: string): Promise<number[]> {
  const [user, achievements, owned, masteredByLevel, convCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { currentStreak: true, hskLevel: true },
    }),
    prisma.achievement.findMany(),
    prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true },
    }),
    prisma.userSrsCard.findMany({
      where: { userId, repetitions: { gte: 5 } },
      include: { vocab: { select: { hskLevel: true } } },
    }),
    prisma.conversationSession.count({ where: { userId, endedAt: { not: null } } }),
  ]);

  if (!user) return [];

  const ownedSet = new Set(owned.map((o) => o.achievementId));
  const masteredCountByHsk = masteredByLevel.reduce<Record<number, number>>((acc, c) => {
    acc[c.vocab.hskLevel] = (acc[c.vocab.hskLevel] ?? 0) + 1;
    return acc;
  }, {});

  const newly: number[] = [];

  for (const a of achievements) {
    if (ownedSet.has(a.id)) continue;
    const c = a.criteria as unknown as Criteria;
    let earned = false;

    if (c.type === 'streak') earned = user.currentStreak >= c.value;
    else if (c.type === 'vocab_mastered_hsk')
      earned = (masteredCountByHsk[c.value] ?? 0) >= 1; // "thuộc toàn bộ" check ngoài scope MVP
    else if (c.type === 'conversation_completed') earned = convCount >= c.value;
    // chars_written tracker — needs writing module data, skip until module 2.5 ships

    if (earned) {
      await prisma.userAchievement.create({
        data: { userId, achievementId: a.id },
      });
      if (a.xpReward > 0) {
        await prisma.user.update({
          where: { id: userId },
          data: { totalXp: { increment: a.xpReward } },
        });
      }
      newly.push(a.id);
    }
  }

  return newly;
}
