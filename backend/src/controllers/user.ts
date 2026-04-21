import { Response } from 'express';
import { z } from 'zod';
import { AuthedRequest } from '../middleware/auth.js';
import { prisma } from '../config/db.js';
import { getProgressSummary } from '../services/activity.js';

export const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  hskLevel: z.number().int().min(1).max(6).optional(),
  tocflLevel: z.number().int().min(1).max(6).optional(),
  characterPreference: z.enum(['simplified', 'traditional']).optional(),
  dailyGoalMinutes: z.number().int().min(5).max(180).optional(),
  avatarUrl: z.string().url().nullable().optional(),
  notificationSettings: z.record(z.unknown()).optional(),
});

export async function me(req: AuthedRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      displayName: true,
      avatarUrl: true,
      hskLevel: true,
      tocflLevel: true,
      characterPreference: true,
      totalXp: true,
      currentStreak: true,
      longestStreak: true,
      dailyGoalMinutes: true,
      notificationSettings: true,
      lastActiveAt: true,
      createdAt: true,
    },
  });
  res.json(user);
}

export async function updateProfile(req: AuthedRequest, res: Response) {
  const data = req.body as z.infer<typeof updateProfileSchema>;
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      ...(data.displayName !== undefined ? { displayName: data.displayName } : {}),
      ...(data.hskLevel !== undefined ? { hskLevel: data.hskLevel } : {}),
      ...(data.tocflLevel !== undefined ? { tocflLevel: data.tocflLevel } : {}),
      ...(data.characterPreference !== undefined ? { characterPreference: data.characterPreference } : {}),
      ...(data.dailyGoalMinutes !== undefined ? { dailyGoalMinutes: data.dailyGoalMinutes } : {}),
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
      ...(data.notificationSettings
        ? { notificationSettings: data.notificationSettings as object }
        : {}),
    },
  });
  res.json(user);
}

export async function progress(req: AuthedRequest, res: Response) {
  const data = await getProgressSummary(req.user.id);
  res.json(data);
}

export async function achievements(req: AuthedRequest, res: Response) {
  const items = await prisma.userAchievement.findMany({
    where: { userId: req.user.id },
    include: { achievement: true },
    orderBy: { earnedAt: 'desc' },
  });
  res.json({ items });
}
