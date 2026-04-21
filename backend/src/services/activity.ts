import { prisma } from '../config/db.js';
import { startOfUtcDay, addDays } from '../utils/week.js';
import { addXp } from './leaderboard.js';

export type ModuleTouched =
  | 'flashcard_srs'
  | 'pronunciation'
  | 'conversation'
  | 'reading'
  | 'writing';

export interface RecordOptions {
  userId: string;
  hskLevel: number;
  minutes?: number;
  xp?: number;
  cardsReviewed?: number;
  module?: ModuleTouched;
  when?: Date;
}

/**
 * Atomic-ish daily activity upsert. Also bumps streak + total_xp on User
 * and pushes XP into the weekly leaderboard ZSET.
 */
export async function recordActivity(opts: RecordOptions) {
  const when = opts.when ?? new Date();
  const day = startOfUtcDay(when);
  const yesterday = startOfUtcDay(addDays(when, -1));

  const user = await prisma.user.findUnique({
    where: { id: opts.userId },
    select: { currentStreak: true, longestStreak: true, lastActiveAt: true },
  });
  if (!user) return;

  // Streak: increment if yesterday had activity, reset to 1 if not.
  const lastDay = startOfUtcDay(user.lastActiveAt);
  let newStreak = user.currentStreak;
  if (lastDay.getTime() === day.getTime()) {
    // already counted today
  } else if (lastDay.getTime() === yesterday.getTime()) {
    newStreak = user.currentStreak + 1;
  } else {
    newStreak = 1;
  }
  const longest = Math.max(newStreak, user.longestStreak);

  await prisma.$transaction([
    prisma.dailyActivity.upsert({
      where: { userId_date: { userId: opts.userId, date: day } },
      update: {
        minutesStudied: { increment: opts.minutes ?? 0 },
        xpEarned: { increment: opts.xp ?? 0 },
        cardsReviewed: { increment: opts.cardsReviewed ?? 0 },
        ...(opts.module
          ? {
              modulesTouched: {
                // Postgres jsonb merge isn't directly supported via Prisma fluent API;
                // simplest: replace via raw — keep array unique server-side later.
                set: [opts.module],
              },
            }
          : {}),
      },
      create: {
        userId: opts.userId,
        date: day,
        minutesStudied: opts.minutes ?? 0,
        xpEarned: opts.xp ?? 0,
        cardsReviewed: opts.cardsReviewed ?? 0,
        modulesTouched: opts.module ? [opts.module] : [],
      },
    }),
    prisma.user.update({
      where: { id: opts.userId },
      data: {
        totalXp: { increment: opts.xp ?? 0 },
        currentStreak: newStreak,
        longestStreak: longest,
        lastActiveAt: when,
      },
    }),
  ]);

  if (opts.xp && opts.xp > 0) {
    await addXp(opts.userId, opts.hskLevel, opts.xp, when);
  }

  return { newStreak, longest };
}

export async function getWeeklyActivity(userId: string, when = new Date()) {
  const today = startOfUtcDay(when);
  const start = addDays(today, -6);
  return prisma.dailyActivity.findMany({
    where: { userId, date: { gte: start, lte: today } },
    orderBy: { date: 'asc' },
  });
}

export async function getProgressSummary(userId: string) {
  const [user, totalCards, masteredCards, dueCount, weekly] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        displayName: true,
        hskLevel: true,
        totalXp: true,
        currentStreak: true,
        longestStreak: true,
        dailyGoalMinutes: true,
      },
    }),
    prisma.userSrsCard.count({ where: { userId } }),
    prisma.userSrsCard.count({ where: { userId, repetitions: { gte: 5 } } }),
    prisma.userSrsCard.count({ where: { userId, nextReviewAt: { lte: new Date() } } }),
    getWeeklyActivity(userId),
  ]);
  return { user, totalCards, masteredCards, dueCount, weekly };
}
