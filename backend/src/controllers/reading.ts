import { Response, Request } from 'express';
import { z } from 'zod';
import { AuthedRequest } from '../middleware/auth.js';
import { prisma } from '../config/db.js';

export const querySchema = z.object({
  hsk: z.string().regex(/^\d+$/).optional().transform(Number),
  tocfl: z.string().regex(/^\d+$/).optional().transform(Number),
  topic: z.string().optional(),
  page: z.string().regex(/^\d+$/).optional().transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).optional().transform(Number).default('10'),
});

export async function getArticles(req: Request, res: Response) {
  const query = querySchema.parse(req.query);
  const skip = (query.page - 1) * query.limit;

  const where: any = {};
  if (query.hsk) where.hskLevel = query.hsk;
  if (query.tocfl) where.tocflLevel = query.tocfl;
  if (query.topic) where.topic = query.topic;

  const [items, total] = await Promise.all([
    prisma.article.findMany({
      where,
      skip,
      take: query.limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        titleVi: true,
        hskLevel: true,
        tocflLevel: true,
        topic: true,
        createdAt: true,
      },
    }),
    prisma.article.count({ where }),
  ]);

  res.json({
    items,
    meta: {
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    },
  });
}

export async function getArticleById(req: Request, res: Response) {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      quizzes: {
        select: {
          id: true,
          questionVi: true,
          options: true,
          // Not sending correctOption or explanationVi to the client before they submit
        },
      },
    },
  });

  if (!article) {
    return res.status(404).json({ error: 'Article not found' });
  }

  res.json(article);
}

export const submitQuizSchema = z.object({
  answers: z.array(
    z.object({
      quizId: z.number().int(),
      answer: z.string(),
    })
  ),
});

export async function submitQuiz(req: AuthedRequest, res: Response) {
  const articleId = parseInt(req.params.id, 10);
  if (isNaN(articleId)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  const { answers } = submitQuizSchema.parse(req.body);

  const quizzes = await prisma.quiz.findMany({
    where: { articleId },
  });

  if (quizzes.length === 0) {
    return res.status(404).json({ error: 'No quizzes found for this article' });
  }

  let correctCount = 0;
  const results = quizzes.map((quiz) => {
    const userAnswer = answers.find((a) => a.quizId === quiz.id)?.answer;
    const isCorrect = userAnswer === quiz.correctOption;
    if (isCorrect) correctCount++;

    return {
      quizId: quiz.id,
      questionVi: quiz.questionVi,
      userAnswer,
      correctOption: quiz.correctOption,
      isCorrect,
      explanationVi: quiz.explanationVi,
    };
  });

  const xpEarned = correctCount * 5; // 5 XP per correct answer

  if (xpEarned > 0) {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { totalXp: { increment: xpEarned } },
    });
  }

  res.json({
    totalQuestions: quizzes.length,
    correctCount,
    xpEarned,
    results,
  });
}
