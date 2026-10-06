import { signAccessToken, signRefreshToken, verifyRefreshToken, verifyAccessToken } from '@utils/jwt';

describe('JWT Utils', () => {
  describe('signAccessToken', () => {
    it('should generate a valid access token', () => {
      const payload = { userId: 1, username: 'testuser' };
      const token = signAccessToken(payload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });
  });

  describe('signRefreshToken', () => {
    it('should generate a valid refresh token', () => {
      const payload = { userId: 1, tokenVersion: 0 };
      const token = signRefreshToken(payload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify a valid refresh token', () => {
      const payload = { userId: 1, tokenVersion: 0 };
      const token = signRefreshToken(payload);
      const decoded = verifyRefreshToken(token);

      expect(decoded.userId).toBe(1);
      expect(decoded.tokenVersion).toBe(0);
      expect(decoded.type).toBe('refresh');
    });

    it('should throw for invalid token', () => {
      expect(() => verifyRefreshToken('invalid-token')).toThrow();
    });

    it('should throw for access token used as refresh token', () => {
      const payload = { userId: 1, username: 'testuser' };
      const token = signAccessToken(payload);

      expect(() => verifyRefreshToken(token)).toThrow();
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify a valid access token', () => {
      const payload = { userId: 1, username: 'testuser' };
      const token = signAccessToken(payload);
      const decoded = verifyAccessToken(token);

      expect(decoded.userId).toBe(1);
      expect(decoded.username).toBe('testuser');
      expect(decoded.type).toBe('access');
    });

    it('should throw for invalid token', () => {
      expect(() => verifyAccessToken('invalid-token')).toThrow();
    });

    it('should throw for refresh token used as access token', () => {
      const payload = { userId: 1, tokenVersion: 0 };
      const token = signRefreshToken(payload);

      expect(() => verifyAccessToken(token)).toThrow();
    });
  });
});