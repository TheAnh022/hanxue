import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { NotFound } from '../utils/errors.js';

export const listQuerySchema = z.object({
  hsk: z.coerce.number().int().min(1).max(6).optional(),
  q: z.string().trim().max(50).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export async function list(req: Request, res: Response) {
  const { hsk, q, page, pageSize } = req.query as unknown as z.infer<typeof listQuerySchema>;
  const where = {
    ...(hsk ? { hskLevel: hsk } : {}),
    ...(q
      ? {
          OR: [
            { hanzi: { contains: q } },
            { pinyin: { contains: q, mode: 'insensitive' as const } },
            { meaningVi: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.vocabulary.findMany({
      where,
      orderBy: [{ frequencyRank: 'asc' }, { id: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.vocabulary.count({ where }),
  ]);

  res.json({ items, page, pageSize, total });
}

export async function detail(req: Request, res: Response) {
  const { id } = req.params as unknown as z.infer<typeof idParamSchema>;
  const vocab = await prisma.vocabulary.findUnique({ where: { id } });
  if (!vocab) throw NotFound('Từ vựng');
  res.json(vocab);
}
