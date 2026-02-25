import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('../../env.js', () => ({
  env: {
    JWT_SECRET: 'test-secret',
    NODE_ENV: 'test',
  }
}));
import { authenticate, type AuthRequest } from '../auth.js';
import * as jwtUtils from '../../utils/jwt.js';
import type { Response, NextFunction } from 'express';

describe('Auth Middleware', () => {
  let req: Partial<AuthRequest>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    req = {
      cookies: {},
    };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    next = vi.fn();
  });

  it('should return 401 if no access token is provided', () => {
    authenticate(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Authentication required' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 if token is invalid', () => {
    req.cookies = { accessToken: 'invalid-token' };
    vi.spyOn(jwtUtils, 'verifyToken').mockImplementation(() => {
      throw new Error('Invalid token');
    });

    authenticate(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid or expired access token' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should call next and set req.user if token is valid', () => {
    const payload = { userId: 'user-123' };
    req.cookies = { accessToken: 'valid-token' };
    vi.spyOn(jwtUtils, 'verifyToken').mockReturnValue(payload);

    authenticate(req as AuthRequest, res as Response, next);

    expect(req.user).toEqual(payload);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
