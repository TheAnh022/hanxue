import { Response } from 'express';
import { z } from 'zod';
import { AuthedRequest } from '../middleware/auth.js';
import { prisma } from '../config/db.js';
import { getPersonalizedSuggestion } from '../services/ai/personalized.js';
import { getWeeklyActivity } from '../services/activity.js';

export const querySchema = z.object({
  refresh: z.coerce.boolean().optional(),
});

interface AreaScore {
  area: string;
  score: number;
  details?: string;
}

async function computeAreas(userId: string): Promise<{ weakest: AreaScore[]; strongest: AreaScore[] }> {
  const recent = await prisma.pronunciationRecord.findMany({
    where: { userId },
    orderBy: { recordedAt: 'desc' },
    take: 50,
    select: { toneScore: true, initialScore: true, finalScore: true, totalScore: true },
  });

  if (recent.length === 0) {
    return { weakest: [], strongest: [] };
  }

  const avg = (key: 'toneScore' | 'initialScore' | 'finalScore') =>
    recent.reduce((s, r) => s + r[key], 0) / recent.length;

  const scores: AreaScore[] = [
    { area: 'tone', score: Math.round(avg('toneScore')) },
    { area: 'initial', score: Math.round(avg('initialScore')) },
    { area: 'final', score: Math.round(avg('finalScore')) },
  ];
  const sorted = [...scores].sort((a, b) => a.score - b.score);
  return { weakest: sorted.slice(0, 2), strongest: sorted.slice(-1) };
}

export async function suggest(req: AuthedRequest, res: Response) {
  const { refresh } = req.query as unknown as z.infer<typeof querySchema>;
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      displayName: true,
      hskLevel: true,
      currentStreak: true,
      dailyGoalMinutes: true,
    },
  });
  if (!user) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User không tồn tại' } });
    return;
  }

  const [vocabKnown, vocabTotal, areas, weekly] = await Promise.all([
    prisma.userSrsCard.count({ where: { userId: req.user.id, repetitions: { gte: 5 } } }),
    prisma.vocabulary.count({ where: { hskLevel: { lte: user.hskLevel } } }),
    computeAreas(req.user.id),
    getWeeklyActivity(req.user.id),
  ]);

  const totalMinutes = weekly.reduce((s, d) => s + d.minutesStudied, 0);
  const avgStudy = weekly.length ? totalMinutes / weekly.length : 0;

  const reply = await getPersonalizedSuggestion({
    userId: req.user.id,
    forceRefresh: refresh,
    vars: {
      USER_NAME: user.displayName,
      HSK_LEVEL: user.hskLevel,
      VOCAB_KNOWN: vocabKnown,
      VOCAB_TOTAL: vocabTotal,
      CURRENT_STREAK: user.currentStreak,
      DAILY_GOAL: user.dailyGoalMinutes,
      AVG_STUDY_TIME: Math.round(avgStudy * 10) / 10,
      WEAKEST_AREAS_JSON: JSON.stringify(areas.weakest),
      STRONGEST_AREAS_JSON: JSON.stringify(areas.strongest),
      WEEKLY_ACTIVITY_JSON: JSON.stringify(
        weekly.map((d) => ({
          date: d.date.toISOString().slice(0, 10),
          minutes: d.minutesStudied,
          xp: d.xpEarned,
          modules: d.modulesTouched,
        })),
      ),
    },
  });

  res.json(reply);
}
