import { Request, Response } from 'express';
import { z } from 'zod';
import * as authService from '../services/auth.js';
import { BadRequest } from '../utils/errors.js';

export const registerSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(120),
  displayName: z.string().min(1).max(50),
});

export const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(1).max(120),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

export async function register(req: Request, res: Response) {
  const data = req.body as z.infer<typeof registerSchema>;
  const result = await authService.register(data);
  res.status(201).json(result);
}

export async function login(req: Request, res: Response) {
  const data = req.body as z.infer<typeof loginSchema>;
  const result = await authService.login(data);
  res.json(result);
}

export async function refresh(req: Request, res: Response) {
  const { refreshToken } = req.body as z.infer<typeof refreshSchema>;
  const tokens = await authService.refresh(refreshToken);
  res.json(tokens);
}

export async function logout(req: Request, res: Response) {
  const { refreshToken } = req.body as z.infer<typeof refreshSchema>;
  if (!refreshToken) throw BadRequest('Cần refreshToken');
  await authService.logout(refreshToken);
  res.status(204).end();
}
