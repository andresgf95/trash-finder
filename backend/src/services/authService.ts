import crypto from 'crypto';
import { userRepository } from '@repositories/userRepository';
import type { RefreshTokenPayload } from '@utils/jwt';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '@utils/jwt';
import { hashPassword, comparePassword } from '@utils/password';
import { AuthenticationError, ConflictError, NotFoundError } from '@middlewares/errorHandler';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterResult {
  user: {
    id: number;
    userName: string;
    email: string;
    karma: number;
    role: 'user' | 'moderator' | 'admin';
  };
  tokens: TokenPair;
}

export interface LoginResult {
  user: {
    id: number;
    userName: string;
    email: string;
    karma: number;
    role: 'user' | 'moderator' | 'admin';
  };
  tokens: TokenPair;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function register(data: {
  userName: string;
  email: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}): Promise<RegisterResult> {
  const existingUser = await userRepository.findByEmail(data.email);
  if (existingUser) {
    throw new ConflictError('O email xa está rexistrado');
  }

  const existingUserName = await userRepository.findByUserName(data.userName);
  if (existingUserName) {
    throw new ConflictError('O nome de usuario xa está en uso');
  }

  const passwordHash = await hashPassword(data.password);

  const result = await userRepository.createUser({
    userName: data.userName,
    email: data.email,
    passwordHash,
  });

  const accessToken = signAccessToken({ userId: result.id, username: result.userName });
  const refreshToken = signRefreshToken({ userId: result.id, tokenVersion: result.tokenVersion });

  await userRepository.createRefreshToken({
    userId: result.id,
    tokenHash: hashToken(refreshToken),
    userAgent: data.userAgent || null,
    ipAddress: data.ipAddress || null,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return {
    user: {
      id: result.id,
      userName: result.userName,
      email: result.email,
      karma: result.karma,
      role: result.role,
    },
    tokens: { accessToken, refreshToken },
  };
}

export async function login(data: {
  email: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}): Promise<LoginResult> {
  const user = await userRepository.findByEmailWithProfile(data.email);

  if (!user) {
    throw new AuthenticationError('Credenciais incorrectas');
  }

  const isValid = await comparePassword(data.password, user.passwordHash);

  if (!isValid) {
    throw new AuthenticationError('Credenciais incorrectas');
  }

  const accessToken = signAccessToken({ userId: user.id, username: user.userName });
  const refreshToken = signRefreshToken({ userId: user.id, tokenVersion: user.tokenVersion });

  await userRepository.createRefreshToken({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    userAgent: data.userAgent || null,
    ipAddress: data.ipAddress || null,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return {
    user: {
      id: user.id,
      userName: user.userName,
      email: user.email,
      karma: user.karma,
      role: user.role,
    },
    tokens: { accessToken, refreshToken },
  };
}

export async function refreshTokens(data: {
  refreshToken: string;
  userAgent?: string;
  ipAddress?: string;
}): Promise<TokenPair> {
  let payload: RefreshTokenPayload;

  try {
    payload = verifyRefreshToken(data.refreshToken);
  } catch {
    throw new AuthenticationError('Token de renovación inválido ou expirado');
  }

  const tokenHash = hashToken(data.refreshToken);

  const storedToken = await userRepository.findByRefreshToken(tokenHash);

  if (!storedToken) {
    throw new AuthenticationError('Token de renovación revocado ou non atopado');
  }

  if (storedToken.expiresAt < new Date()) {
    await storedToken.update({ revokedAt: new Date() });
    throw new AuthenticationError('Token de renovación expirado');
  }

  const user = await userRepository.findById(payload.userId);

  if (!user) {
    throw new AuthenticationError('Usuario non atopado');
  }

  if (user.tokenVersion !== payload.tokenVersion) {
    await userRepository.revokeAllUserTokens(user.id);
    throw new AuthenticationError('Token de renovación revocado (versión de token cambiada)');
  }

  await storedToken.update({ revokedAt: new Date() });

  const newAccessToken = signAccessToken({ userId: user.id, username: user.userName });
  const newRefreshToken = signRefreshToken({ userId: user.id, tokenVersion: user.tokenVersion });

  await userRepository.createRefreshToken({
    userId: user.id,
    tokenHash: hashToken(newRefreshToken),
    userAgent: data.userAgent || null,
    ipAddress: data.ipAddress || null,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

export async function logout(data: {
  refreshToken?: string;
  userId: number;
  revokeAll?: boolean;
}): Promise<void> {
  if (data.revokeAll) {
    await userRepository.revokeAllUserTokens(data.userId);
    await userRepository.incrementTokenVersion(data.userId);
    return;
  }

  if (data.refreshToken) {
    const tokenHash = hashToken(data.refreshToken);
    await userRepository.revokeRefreshToken(tokenHash);
  }
}

export async function revokeAllUserTokens(userId: number): Promise<void> {
  await userRepository.revokeAllUserTokens(userId);
  await userRepository.incrementTokenVersion(userId);
}

export async function getUserById(userId: number) {
  const user = await userRepository.findByIdWithProfile(userId);

  if (!user) {
    throw new NotFoundError('Usuario non atopado');
  }

  return user;
}

export async function cleanupExpiredTokens(): Promise<number> {
  return userRepository.deleteExpiredTokens();
}

export const authService = {
  register,
  login,
  refreshTokens,
  logout,
  revokeAllUserTokens,
  getUserById,
  cleanupExpiredTokens,
};
