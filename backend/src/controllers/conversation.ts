import { Response } from 'express';
import { z } from 'zod';
import { AuthedRequest } from '../middleware/auth.js';
import { prisma } from '../config/db.js';
import { redis, REDIS_KEYS } from '../config/redis.js';
import { generateConversationReply } from '../services/ai/conversation.js';
import { recordActivity } from '../services/activity.js';
import { evaluateAchievements } from '../services/achievements.js';
import { BadRequest, NotFound, Forbidden } from '../utils/errors.js';
import type { HistoryMsg } from '../services/ai/claude.js';

const SESSION_TTL_SEC = 60 * 60 * 6; // 6h
const MAX_TURNS = 30;

export const startSchema = z.object({
  scenarioSlug: z.string().min(1).max(50),
});

export const messageSchema = z.object({
  content: z.string().min(1).max(500),
  hintRequested: z.boolean().optional(),
});

export const idParamSchema = z.object({
  id: z.string().uuid(),
});

interface StoredMessage extends HistoryMsg {
  ts: string;
  pinyin?: string;
  translation_vi?: string;
  corrections?: unknown;
}

async function loadSession(sessionId: string, userId: string) {
  const cached = await redis.get(REDIS_KEYS.conversationSession(sessionId));
  if (cached) {
    const parsed = JSON.parse(cached) as { userId: string; messages: StoredMessage[] };
    if (parsed.userId !== userId) throw Forbidden('Không có quyền truy cập session');
    return parsed;
  }
  const session = await prisma.conversationSession.findFirst({
    where: { id: sessionId, userId },
  });
  if (!session) throw NotFound('Session hội thoại');
  return { userId, messages: (session.messages as unknown as StoredMessage[]) ?? [] };
}

async function saveSessionCache(sessionId: string, userId: string, messages: StoredMessage[]) {
  await redis.set(
    REDIS_KEYS.conversationSession(sessionId),
    JSON.stringify({ userId, messages }),
    'EX',
    SESSION_TTL_SEC,
  );
}

export async function start(req: AuthedRequest, res: Response) {
  const { scenarioSlug } = req.body as z.infer<typeof startSchema>;
  const scenario = await prisma.scenario.findUnique({ where: { slug: scenarioSlug } });
  if (!scenario) throw NotFound('Kịch bản');

  const me = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { hskLevel: true },
  });
  const hskLevel = me?.hskLevel ?? 1;

  const session = await prisma.conversationSession.create({
    data: {
      userId: req.user.id,
      scenarioId: scenario.id,
      hskLevel,
      messages: [],
    },
  });

  await saveSessionCache(session.id, req.user.id, []);

  res.status(201).json({
    sessionId: session.id,
    scenario: {
      slug: scenario.slug,
      nameVi: scenario.nameVi,
      descVi: scenario.descVi,
      personaName: scenario.personaName,
      personaDesc: scenario.personaDesc,
      keywords: scenario.keywords,
    },
    hskLevel,
    startedAt: session.startedAt,
  });
}

export async function sendMessage(req: AuthedRequest, res: Response) {
  const { id } = req.params as unknown as z.infer<typeof idParamSchema>;
  const { content, hintRequested } = req.body as z.infer<typeof messageSchema>;

  const session = await prisma.conversationSession.findFirst({
    where: { id, userId: req.user.id },
    include: { scenario: true },
  });
  if (!session) throw NotFound('Session hội thoại');
  if (session.endedAt) throw BadRequest('Session đã kết thúc');
  if (session.turnCount >= MAX_TURNS) throw BadRequest('Vượt giới hạn lượt hội thoại');

  const cached = await loadSession(id, req.user.id);
  const history: HistoryMsg[] = cached.messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const reply = await generateConversationReply({
    userMessage: content,
    turnNumber: session.turnCount + 1,
    hintRequested,
    vars: {
      HSK_LEVEL: session.hskLevel,
      SCENARIO_NAME: session.scenario.nameVi,
      SCENARIO_DESC: session.scenario.descVi,
      PERSONA_NAME: session.scenario.personaName,
      PERSONA_DESC: session.scenario.personaDesc,
    },
    history,
  });

  const now = new Date().toISOString();
  const newMessages: StoredMessage[] = [
    ...cached.messages,
    { role: 'user', content, ts: now },
    {
      role: 'assistant',
      content: reply.reply,
      pinyin: reply.pinyin,
      translation_vi: reply.translation_vi,
      corrections: reply.corrections,
      ts: now,
    },
  ];

  await prisma.conversationSession.update({
    where: { id: session.id },
    data: {
      messages: newMessages as unknown as object,
      turnCount: { increment: 1 },
    },
  });
  await saveSessionCache(session.id, req.user.id, newMessages);

  await recordActivity({
    userId: req.user.id,
    hskLevel: session.hskLevel,
    minutes: 0.5,
    xp: 5,
    module: 'conversation',
  });

  res.json({ reply, xpEarned: 5 });
}

export async function end(req: AuthedRequest, res: Response) {
  const { id } = req.params as unknown as z.infer<typeof idParamSchema>;
  const session = await prisma.conversationSession.findFirst({
    where: { id, userId: req.user.id },
  });
  if (!session) throw NotFound('Session hội thoại');
  if (session.endedAt) {
    res.json({ session, newAchievements: [] });
    return;
  }

  const messages = (session.messages as unknown as StoredMessage[]) ?? [];
  const errorSummary = messages.reduce(
    (acc: { total: number; byType: Record<string, number> }, m) => {
      const corrections = (m.corrections as { grammar_point?: string }[] | undefined) ?? [];
      for (const c of corrections) {
        acc.total += 1;
        const key = c.grammar_point ?? 'other';
        acc.byType[key] = (acc.byType[key] ?? 0) + 1;
      }
      return acc;
    },
    { total: 0, byType: {} },
  );

  const xpBonus = Math.min(50, session.turnCount * 2);
  const updated = await prisma.conversationSession.update({
    where: { id: session.id },
    data: {
      endedAt: new Date(),
      errorSummary: errorSummary as unknown as object,
      xpEarned: { increment: xpBonus },
    },
  });

  await recordActivity({
    userId: req.user.id,
    hskLevel: session.hskLevel,
    xp: xpBonus,
    module: 'conversation',
  });

  await redis.del(REDIS_KEYS.conversationSession(id));
  const newAchievements = await evaluateAchievements(req.user.id);

  res.json({ session: updated, xpBonus, errorSummary, newAchievements });
}

export async function listScenarios(_req: AuthedRequest, res: Response) {
  const scenarios = await prisma.scenario.findMany({ orderBy: { id: 'asc' } });
  res.json({ items: scenarios });
}
