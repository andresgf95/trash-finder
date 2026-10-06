import { jest } from '@jest/globals';

// Mock the modules using jest.mock
jest.mock('../../src/repositories/userRepository', () => ({
  userRepository: {
    findByEmail: jest.fn(),
    findByUserName: jest.fn(),
    findById: jest.fn(),
    findByIdWithProfile: jest.fn(),
    findByEmailWithProfile: jest.fn(),
    findByUserNameWithProfile: jest.fn(),
    createUser: jest.fn(),
    updateUser: jest.fn(),
    updateProfile: jest.fn(),
    incrementKarma: jest.fn(),
    incrementTokenVersion: jest.fn(),
    getTokenVersion: jest.fn(),
    findByRefreshToken: jest.fn(),
    createRefreshToken: jest.fn(),
    revokeRefreshToken: jest.fn(),
    revokeAllUserTokens: jest.fn(),
    deleteExpiredTokens: jest.fn(),
    getUserStats: jest.fn()
  }
}));

jest.mock('../../src/utils/jwt', () => ({
  signAccessToken: jest.fn(),
  signRefreshToken: jest.fn(),
  verifyRefreshToken: jest.fn(),
  RefreshTokenPayload: {} as any
}));

jest.mock('../../src/utils/password', () => ({
  hashPassword: jest.fn(),
  comparePassword: jest.fn()
}));

jest.mock('../../src/config/env', () => ({
  getEnv: () => ({
    JWT_ACCESS_SECRET: 'test-access-secret-key-for-testing-only-32chars',
    JWT_REFRESH_SECRET: 'test-refresh-secret-key-for-testing-only-32chars',
    JWT_ACCESS_EXPIRY: '15m',
    JWT_REFRESH_EXPIRY: '7d'
  })
}));

jest.mock('../../src/middlewares/errorHandler', () => ({
  AuthenticationError: class AuthenticationError extends Error {
    constructor(message: string = 'No autorizado') {
      super(message);
      this.name = 'AuthenticationError';
    }
  },
  ConflictError: class ConflictError extends Error {
    constructor(message: string = 'Conflicto') {
      super(message);
      this.name = 'ConflictError';
    }
  },
  NotFoundError: class NotFoundError extends Error {
    constructor(message: string = 'Recurso no encontrado') {
      super(message);
      this.name = 'NotFoundError';
    }
  }
}));

// Import the mocked modules
import { userRepository } from '../../src/repositories/userRepository';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../src/utils/jwt';
import { hashPassword, comparePassword } from '../../src/utils/password';
import { authService } from '../../src/services/authService';

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const mockUser = {
        id: 1,
        userName: 'testuser',
        email: 'test@example.com',
        karma: 0,
        tokenVersion: 0
      };

      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.findByUserName.mockResolvedValue(null);
      userRepository.createUser.mockResolvedValue(mockUser);
      hashPassword.mockResolvedValue('hashedPassword');
      signAccessToken.mockReturnValue('access-token');
      signRefreshToken.mockReturnValue('refresh-token');
      userRepository.createRefreshToken.mockResolvedValue({} as any);

      const result = await authService.register({
        userName: 'testuser',
        email: 'test@example.com',
        password: 'Password123!',
        userAgent: 'test-agent',
        ipAddress: '127.0.0.1'
      });

      expect(result.user).toEqual({
        id: 1,
        userName: 'testuser',
        email: 'test@example.com',
        karma: 0
      });
      expect(result.tokens).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token'
      });
      expect(userRepository.createUser).toHaveBeenCalledWith({
        userName: 'testuser',
        email: 'test@example.com',
        passwordHash: 'hashedPassword'
      });
      expect(userRepository.createRefreshToken).toHaveBeenCalled();
    });

    it('should throw ConflictError when email already exists', async () => {
      userRepository.findByEmail.mockResolvedValue({ id: 1, email: 'test@example.com' });

      await expect(authService.register({
        userName: 'testuser',
        email: 'test@example.com',
        password: 'Password123!'
      })).rejects.toThrow('O email xa está rexistrado');
    });

    it('should throw ConflictError when username already exists', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.findByUserName.mockResolvedValue({ id: 1, userName: 'testuser' });

      await expect(authService.register({
        userName: 'testuser',
        email: 'test@example.com',
        password: 'Password123!'
      })).rejects.toThrow('O nome de usuario xa está en uso');
    });
  });

  describe('login', () => {
    it('should login successfully with correct credentials', async () => {
      const mockUser = {
        id: 1,
        userName: 'testuser',
        email: 'test@example.com',
        passwordHash: 'hashedPassword',
        tokenVersion: 0,
        karma: 0
      };

      userRepository.findByEmailWithProfile.mockResolvedValue(mockUser);
      comparePassword.mockResolvedValue(true);
      signAccessToken.mockReturnValue('access-token');
      signRefreshToken.mockReturnValue('refresh-token');
      userRepository.createRefreshToken.mockResolvedValue({} as any);

      const result = await authService.login({
        email: 'test@example.com',
        password: 'Password123!',
        userAgent: 'test-agent',
        ipAddress: '127.0.0.1'
      });

      expect(result.user).toEqual({
        id: 1,
        userName: 'testuser',
        email: 'test@example.com',
        karma: 0
      });
      expect(result.tokens.accessToken).toBe('access-token');
      expect(result.tokens.refreshToken).toBe('refresh-token');
    });

    it('should throw AuthenticationError for non-existent user', async () => {
      userRepository.findByEmailWithProfile.mockResolvedValue(null);

      await expect(authService.login({
        email: 'nonexistent@example.com',
        password: 'Password123!'
      })).rejects.toThrow('Credenciais incorrectas');
    });

    it('should throw AuthenticationError for wrong password', async () => {
      const mockUser = {
        id: 1,
        userName: 'testuser',
        email: 'test@example.com',
        passwordHash: 'hashedPassword',
        tokenVersion: 0,
        karma: 0
      };

      userRepository.findByEmailWithProfile.mockResolvedValue(mockUser);
      comparePassword.mockResolvedValue(false);

      await expect(authService.login({
        email: 'test@example.com',
        password: 'WrongPassword123!'
      })).rejects.toThrow('Credenciais incorrectas');
    });
  });

  describe('refreshTokens', () => {
    it('should refresh tokens successfully', async () => {
      const mockPayload = { userId: 1, tokenVersion: 0, type: 'refresh', iat: Date.now(), exp: Date.now() + 86400000 };
      const mockStoredToken = { expiresAt: new Date(Date.now() + 86400000), update: jest.fn() };
      const mockUser = { id: 1, userName: 'testuser', tokenVersion: 0 };

      verifyRefreshToken.mockReturnValue(mockPayload);
      userRepository.findByRefreshToken.mockResolvedValue(mockStoredToken);
      userRepository.findById.mockResolvedValue(mockUser);
      signAccessToken.mockReturnValue('new-access-token');
      signRefreshToken.mockReturnValue('new-refresh-token');
      userRepository.createRefreshToken.mockResolvedValue({} as any);

      const result = await authService.refreshTokens({
        refreshToken: 'valid-refresh-token',
        userAgent: 'test-agent',
        ipAddress: '127.0.0.1'
      });

      expect(result.accessToken).toBe('new-access-token');
      expect(result.refreshToken).toBe('new-refresh-token');
      expect(mockStoredToken.update).toHaveBeenCalledWith({ revokedAt: expect.any(Date) });
    });

    it('should throw AuthenticationError for invalid refresh token', async () => {
      verifyRefreshToken.mockImplementation(() => { throw new Error('Invalid token'); });

      await expect(authService.refreshTokens({
        refreshToken: 'invalid-token'
      })).rejects.toThrow('Token de renovación inválido ou expirado');
    });

    it('should throw AuthenticationError for revoked token', async () => {
      const mockPayload = { userId: 1, tokenVersion: 0, type: 'refresh', iat: Date.now(), exp: Date.now() + 86400000 };

      verifyRefreshToken.mockReturnValue(mockPayload);
      userRepository.findByRefreshToken.mockResolvedValue(null);

      await expect(authService.refreshTokens({
        refreshToken: 'revoked-token'
      })).rejects.toThrow('Token de renovación revocado ou non atopado');
    });

    it('should throw AuthenticationError for expired token', async () => {
      const mockPayload = { userId: 1, tokenVersion: 0, type: 'refresh', iat: Date.now(), exp: Date.now() + 86400000 };
      const mockStoredToken = { expiresAt: new Date(Date.now() - 86400000), update: jest.fn() };

      verifyRefreshToken.mockReturnValue(mockPayload);
      userRepository.findByRefreshToken.mockResolvedValue(mockStoredToken);

      await expect(authService.refreshTokens({
        refreshToken: 'expired-token'
      })).rejects.toThrow('Token de renovación expirado');
    });

    it('should throw AuthenticationError when token version changed', async () => {
      const mockPayload = { userId: 1, tokenVersion: 0, type: 'refresh', iat: Date.now(), exp: Date.now() + 86400000 };
      const mockStoredToken = { expiresAt: new Date(Date.now() + 86400000), update: jest.fn() };
      const mockUser = { id: 1, userName: 'testuser', tokenVersion: 1 };

      verifyRefreshToken.mockReturnValue(mockPayload);
      userRepository.findByRefreshToken.mockResolvedValue(mockStoredToken);
      userRepository.findById.mockResolvedValue(mockUser);
      userRepository.revokeAllUserTokens.mockResolvedValue(1);

      await expect(authService.refreshTokens({
        refreshToken: 'valid-token'
      })).rejects.toThrow('Token de renovación revocado (versión de token cambiada)');
    });
  });

  describe('logout', () => {
    it('should revoke all tokens when revokeAll is true', async () => {
      userRepository.revokeAllUserTokens.mockResolvedValue(1);
      userRepository.incrementTokenVersion.mockResolvedValue(undefined);

      await authService.logout({
        userId: 1,
        revokeAll: true
      });

      expect(userRepository.revokeAllUserTokens).toHaveBeenCalledWith(1);
      expect(userRepository.incrementTokenVersion).toHaveBeenCalledWith(1);
    });

    it('should revoke specific token when refreshToken provided', async () => {
      userRepository.revokeRefreshToken.mockResolvedValue(true);

      await authService.logout({
        userId: 1,
        refreshToken: 'refresh-token'
      });

      expect(userRepository.revokeRefreshToken).toHaveBeenCalled();
    });
  });

  describe('getUserById', () => {
    it('should return user by id', async () => {
      const mockUser = {
        id: 1,
        userName: 'testuser',
        email: 'test@example.com',
        karma: 10,
        createdAt: new Date()
      };

      userRepository.findByIdWithProfile.mockResolvedValue(mockUser);

      const result = await authService.getUserById(1);

      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundError when user not found', async () => {
      userRepository.findByIdWithProfile.mockResolvedValue(null);

      await expect(authService.getUserById(999)).rejects.toThrow('Usuario non atopado');
    });
  });

  describe('cleanupExpiredTokens', () => {
    it('should return number of deleted tokens', async () => {
      userRepository.deleteExpiredTokens.mockResolvedValue(5);

      const result = await authService.cleanupExpiredTokens();

      expect(result).toBe(5);
      expect(userRepository.deleteExpiredTokens).toHaveBeenCalled();
    });
  });
});