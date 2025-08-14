// Simple in-memory IP-based rate limiter middleware.
import { Request, Response, NextFunction } from "express";

interface RateLimitRecord {
  count: number;
  lastRequestTime: number;
}

const requests: Record<string, RateLimitRecord> = {};
const WINDOW_MS = 15 * 60 * 1000; 
const MAX_REQUESTS = 100;

export function simpleRateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || "unknown";
  const now = Date.now();

  if (!requests[ip]) {
    requests[ip] = { count: 1, lastRequestTime: now };
    return next();
  }

  const timePassed = now - requests[ip].lastRequestTime;

  if (timePassed > WINDOW_MS) {
    requests[ip] = { count: 1, lastRequestTime: now };
    return next();
  }

  requests[ip].count++;

  if (requests[ip].count > MAX_REQUESTS) {
    return res.status(429).json({ error: "Too many requests, please try again later." });
  }

  next();
}
