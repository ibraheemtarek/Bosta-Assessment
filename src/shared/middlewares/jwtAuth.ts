// JWT middleware to protect routes and helper to sign tokens.
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface JwtUser {
  sub: string;
  role?: string;
  [key: string]: unknown;
}

export function jwtAuth() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not set');
  }

  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.header('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : undefined;

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Missing Bearer token' });
    }

    try {
      const payload = jwt.verify(token, secret) as JwtUser;
      (req as any).user = payload;
      next();
    } catch (err) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Invalid or expired token' });
    }
  };
}

export function signToken(payload: JwtUser, options?: jwt.SignOptions) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  return jwt.sign(payload, secret, { expiresIn: '1h', ...options });
}
