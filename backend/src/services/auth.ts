import { prisma } from '../config/db.js';
import { hashPassword, sha256, verifyPassword } from '../utils/hash.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { Conflict, Unauthorized } from '../utils/errors.js';
import { addDays } from '../utils/week.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface PublicUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  hskLevel: number;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  dailyGoalMinutes: number;
}

const REFRESH_TTL_DAYS = 30;

function toPublic(u: {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  hskLevel: number;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  dailyGoalMinutes: number;
}): PublicUser {
  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    avatarUrl: u.avatarUrl,
    hskLevel: u.hskLevel,
    totalXp: u.totalXp,
    currentStreak: u.currentStreak,
    longestStreak: u.longestStreak,
    dailyGoalMinutes: u.dailyGoalMinutes,
  };
}

async function issueTokens(userId: string, email: string): Promise<AuthTokens> {
  const accessToken = signAccessToken({ sub: userId, email });
  const refreshToken = signRefreshToken({ sub: userId, email });

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: sha256(refreshToken),
      expiresAt: addDays(new Date(), REFRESH_TTL_DAYS),
    },
  });
  return { accessToken, refreshToken };
}

export async function register(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<{ user: PublicUser; tokens: AuthTokens }> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw Conflict('Email đã được sử dụng');

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      displayName: input.displayName,
    },
  });
  const tokens = await issueTokens(user.id, user.email);
  return { user: toPublic(user), tokens };
}

export async function login(input: {
  email: string;
  password: string;
}): Promise<{ user: PublicUser; tokens: AuthTokens }> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !user.passwordHash) throw Unauthorized('Email hoặc mật khẩu không đúng');
  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) throw Unauthorized('Email hoặc mật khẩu không đúng');

  const tokens = await issueTokens(user.id, user.email);
  return { user: toPublic(user), tokens };
}

export async function refresh(refreshToken: string): Promise<AuthTokens> {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw Unauthorized('Refresh token không hợp lệ');
  }

  const tokenHash = sha256(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw Unauthorized('Refresh token đã hết hạn hoặc bị thu hồi');
  }

  // Rotate: revoke old, issue new pair
  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });
  return issueTokens(payload.sub, payload.email);
}

export async function logout(refreshToken: string) {
  const tokenHash = sha256(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
