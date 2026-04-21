import { Response } from 'express';
import { z } from 'zod';
import { AuthedRequest } from '../middleware/auth.js';
import { prisma } from '../config/db.js';
import { getUserRank, getWeeklyLeaderboard } from '../services/leaderboard.js';

export const weeklyQuerySchema = z.object({
  hsk: z.coerce.number().int().min(1).max(6).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export async function weekly(req: AuthedRequest, res: Response) {
  const { hsk, limit } = req.query as unknown as z.infer<typeof weeklyQuerySchema>;
  const me = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { hskLevel: true },
  });
  const level = hsk ?? me?.hskLevel ?? 1;
  const [items, my] = await Promise.all([
    getWeeklyLeaderboard(level, limit),
    getUserRank(req.user.id, level),
  ]);
  res.json({ hskLevel: level, items, you: my });
}
