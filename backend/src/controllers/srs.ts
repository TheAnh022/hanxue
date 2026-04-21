import { Response } from 'express';
import { z } from 'zod';
import { AuthedRequest } from '../middleware/auth.js';
import * as srsService from '../services/srs.js';
import { recordActivity } from '../services/activity.js';
import { evaluateAchievements } from '../services/achievements.js';
import { prisma } from '../config/db.js';

export const dueQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const reviewSchema = z.object({
  cardId: z.string().uuid(),
  ease: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  durationSec: z.number().min(0).max(600).optional(),
});

export const addCardSchema = z.object({
  vocabId: z.number().int().positive(),
});

const XP_PER_REVIEW: Record<1 | 2 | 3 | 4, number> = { 1: 1, 2: 3, 3: 5, 4: 7 };

export async function due(req: AuthedRequest, res: Response) {
  const { limit } = req.query as unknown as z.infer<typeof dueQuerySchema>;
  const cards = await srsService.getDueCards(req.user.id, limit);
  res.json({ items: cards });
}

export async function review(req: AuthedRequest, res: Response) {
  const data = req.body as z.infer<typeof reviewSchema>;
  const updated = await srsService.reviewCard(req.user.id, data.cardId, data.ease);

  const xp = XP_PER_REVIEW[data.ease];
  const minutes = (data.durationSec ?? 5) / 60;
  const me = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { hskLevel: true },
  });
  await recordActivity({
    userId: req.user.id,
    hskLevel: me?.hskLevel ?? 1,
    minutes,
    xp,
    cardsReviewed: 1,
    module: 'flashcard_srs',
  });

  const newAchievements = await evaluateAchievements(req.user.id);
  res.json({ card: updated, xpEarned: xp, newAchievements });
}

export async function addCard(req: AuthedRequest, res: Response) {
  const { vocabId } = req.body as z.infer<typeof addCardSchema>;
  const card = await srsService.ensureCard(req.user.id, vocabId);
  res.status(201).json(card);
}
