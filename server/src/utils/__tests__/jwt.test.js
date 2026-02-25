import { describe, it, expect } from 'vitest';
import { vi } from 'vitest';
vi.mock('../../env.js', () => ({
    env: {
        JWT_SECRET: 'test-secret',
        NODE_ENV: 'test',
    }
}));
import { signAccessToken, signRefreshToken, verifyToken } from '../jwt.js';
describe('JWT Utils', () => {
    const payload = { userId: 'user-123' };
    it('should sign and verify an access token', () => {
        const token = signAccessToken(payload);
        expect(token).toBeDefined();
        expect(typeof token).toBe('string');
        const verified = verifyToken(token);
        expect(verified.userId).toBe(payload.userId);
    });
    it('should sign and verify a refresh token', () => {
        const token = signRefreshToken(payload);
        expect(token).toBeDefined();
        expect(typeof token).toBe('string');
        const verified = verifyToken(token);
        expect(verified.userId).toBe(payload.userId);
    });
    it('should throw an error for an invalid token', () => {
        expect(() => verifyToken('invalid-token')).toThrow();
    });
});
//# sourceMappingURL=jwt.test.js.map