import { Response } from 'express';
import { z } from 'zod';
import { AuthedRequest } from '../middleware/auth.js';
import { prisma } from '../config/db.js';
import { analyzePronunciation } from '../services/ai/pronunciation.js';
import { recordActivity } from '../services/activity.js';

const syllableSchema = z.object({
  syllable: z.string(),
  confidence: z.number().min(0).max(1),
  tone_detected: z.number().int().min(0).max(4).optional(),
});

export const analyzeSchema = z.object({
  vocabId: z.number().int().positive().optional(),
  targetText: z.string().min(1).max(200),
  targetPinyin: z.string().min(1).max(400),
  recognizedText: z.string().max(200).default(''),
  syllableScores: z.array(syllableSchema).default([]),
  audioUrl: z.string().url().optional(),
});

export async function analyze(req: AuthedRequest, res: Response) {
  const data = req.body as z.infer<typeof analyzeSchema>;
  const me = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { hskLevel: true },
  });

  let practiceHistory = 0;
  let avgScore = 0;
  if (data.vocabId) {
    const prev = await prisma.pronunciationRecord.findMany({
      where: { userId: req.user.id, vocabId: data.vocabId },
      select: { totalScore: true },
    });
    practiceHistory = prev.length;
    avgScore = prev.length
      ? prev.reduce((s, p) => s + p.totalScore, 0) / prev.length
      : 0;
  }

  const reply = await analyzePronunciation({
    vars: {
      TARGET_TEXT: data.targetText,
      TARGET_PINYIN: data.targetPinyin,
      RECOGNIZED_TEXT: data.recognizedText,
      SYLLABLE_SCORES_JSON: JSON.stringify(data.syllableScores),
      PRACTICE_HISTORY: practiceHistory,
      AVG_SCORE: Math.round(avgScore),
    },
  });

  const record = await prisma.pronunciationRecord.create({
    data: {
      userId: req.user.id,
      vocabId: data.vocabId,
      targetText: data.targetText,
      targetPinyin: data.targetPinyin,
      recognizedText: data.recognizedText,
      audioUrl: data.audioUrl,
      toneScore: reply.tone_score,
      initialScore: reply.initial_score,
      finalScore: reply.final_score,
      totalScore: reply.total_score,
      aiFeedback: reply as unknown as object,
    },
  });

  const xp = Math.max(2, Math.round(reply.total_score / 10));
  await recordActivity({
    userId: req.user.id,
    hskLevel: me?.hskLevel ?? 1,
    minutes: 0.3,
    xp,
    module: 'pronunciation',
  });

  res.json({ analysis: reply, recordId: record.id, xpEarned: xp });
}

export async function history(req: AuthedRequest, res: Response) {
  const items = await prisma.pronunciationRecord.findMany({
    where: { userId: req.user.id },
    orderBy: { recordedAt: 'desc' },
    take: 50,
    include: { vocab: { select: { id: true, hanzi: true, pinyin: true } } },
  });
  res.json({ items });
}
