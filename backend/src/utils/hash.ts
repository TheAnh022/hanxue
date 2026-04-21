import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

export const hashPassword = (plain: string) => bcrypt.hash(plain, env.BCRYPT_ROUNDS);
export const verifyPassword = (plain: string, hash: string) =>
  bcrypt.compare(plain, hash);

export const sha256 = (input: string) =>
  crypto.createHash('sha256').update(input).digest('hex');
