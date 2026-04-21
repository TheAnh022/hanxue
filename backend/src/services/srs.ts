import { prisma } from '../config/db.js';
import { addDays } from '../utils/week.js';
import { NotFound } from '../utils/errors.js';

// Ease grade per SuperMemo SM-2 / Anki convention
//   1 = Again (lapse)   2 = Hard   3 = Good   4 = Easy
export type Ease = 1 | 2 | 3 | 4;

export interface SrsState {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: Date;
}

const MIN_EF = 1.3;
const HARD_INTERVAL_MULT = 1.2;
const EASY_BONUS = 1.3;

/** Pure SM-2 step. */
export function nextSrsState(prev: SrsState, ease: Ease, now = new Date()): SrsState {
  let { easeFactor, intervalDays, repetitions, lapses } = prev;

  if (ease === 1) {
    repetitions = 0;
    intervalDays = 1;
    lapses += 1;
    easeFactor = Math.max(MIN_EF, easeFactor - 0.2);
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 3;
    else if (ease === 2) intervalDays = Math.max(1, Math.round(intervalDays * HARD_INTERVAL_MULT));
    else if (ease === 3) intervalDays = Math.round(intervalDays * easeFactor);
    else intervalDays = Math.round(intervalDays * easeFactor * EASY_BONUS);

    repetitions += 1;

    const efDelta = ease === 2 ? -0.15 : ease === 3 ? 0 : 0.15;
    easeFactor = Math.max(MIN_EF, easeFactor + efDelta);
  }

  return {
    easeFactor,
    intervalDays,
    repetitions,
    lapses,
    nextReviewAt: addDays(now, intervalDays),
  };
}

export async function getDueCards(userId: string, limit = 20) {
  return prisma.userSrsCard.findMany({
    where: { userId, nextReviewAt: { lte: new Date() } },
    include: { vocab: true },
    orderBy: { nextReviewAt: 'asc' },
    take: limit,
  });
}

export async function ensureCard(userId: string, vocabId: number) {
  return prisma.userSrsCard.upsert({
    where: { userId_vocabId: { userId, vocabId } },
    update: {},
    create: { userId, vocabId },
  });
}

export async function reviewCard(userId: string, cardId: string, ease: Ease) {
  const card = await prisma.userSrsCard.findFirst({ where: { id: cardId, userId } });
  if (!card) throw NotFound('Thẻ ôn tập');

  const next = nextSrsState(
    {
      easeFactor: card.easeFactor,
      intervalDays: card.intervalDays,
      repetitions: card.repetitions,
      lapses: card.lapses,
      nextReviewAt: card.nextReviewAt,
    },
    ease,
  );

  return prisma.userSrsCard.update({
    where: { id: card.id },
    data: {
      easeFactor: next.easeFactor,
      intervalDays: next.intervalDays,
      repetitions: next.repetitions,
      lapses: next.lapses,
      nextReviewAt: next.nextReviewAt,
      lastReviewedAt: new Date(),
    },
  });
}
