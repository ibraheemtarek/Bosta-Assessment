// Defines /auth endpoints (login) with body validation, rate limiting, and JWT issuing.
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { signToken } from '../../shared/middlewares/jwtAuth';
import { simpleRateLimiter } from '../../shared/utils/rateLimit';

const router = Router();

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

const loginLimiter = simpleRateLimiter;

router.post('/login', loginLimiter, (req: Request, res: Response) => {
  const parse = loginSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: 'BadRequest', message: 'Invalid request body' });
  }

  const { username, password } = parse.data;

  const expectedUser = process.env.AUTH_USERNAME || 'admin';
  const expectedPass = process.env.AUTH_PASSWORD || 'admin';

  if (username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Invalid credentials' });
  }

  const token = signToken({ sub: username, role: 'user' });
  return res.json({ access_token: token, token_type: 'Bearer', expires_in: 3600 });
});

export default router;
