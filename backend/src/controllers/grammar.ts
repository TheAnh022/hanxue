import { Response } from 'express';
import { z } from 'zod';
import { AuthedRequest } from '../middleware/auth.js';
import { checkGrammar } from '../services/ai/grammar.js';
import { prisma } from '../config/db.js';

export const checkSchema = z.object({
  sentence: z.string().min(1).max(500),
  context: z.string().max(500).optional(),
  focus: z.enum(['grammar', 'vocabulary', 'all']).optional(),
});

export async function check(req: AuthedRequest, res: Response) {
  const data = req.body as z.infer<typeof checkSchema>;
  const me = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { hskLevel: true },
  });
  const reply = await checkGrammar({
    sentence: data.sentence,
    context: data.context,
    focus: data.focus,
    vars: { HSK_LEVEL: me?.hskLevel ?? 1 },
  });
  res.json(reply);
}
