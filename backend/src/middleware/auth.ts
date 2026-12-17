import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { prisma } from '../db';
import { AppError } from '../lib/errors';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express { interface Request { userId?: string; userRole?: string } }
}

export const handler = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).then((data) => { if (!res.headersSent) res.json(data); }).catch(next);
  };

async function resolve(req: Request): Promise<{ id: string; role: string; blocked: boolean } | null> {
  const h = req.headers.authorization ?? '';
  if (!h.startsWith('Bearer ')) return null;
  try {
    const p = jwt.verify(h.slice(7), config.jwtSecret) as jwt.JwtPayload;
    return p.sub ? await prisma.user.findUnique({ where: { id: String(p.sub) }, select: { id: true, role: true, blocked: true } }) : null;
  } catch { return null; }
}

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  resolve(req).then((u) => { if (!u) throw new AppError(401, 'UNAUTHORIZED'); if (u.blocked) throw new AppError(403, 'ACCOUNT_BLOCKED'); req.userId = u.id; req.userRole = u.role; next(); }).catch(next);
};
export const optionalAuth = (req: Request, _res: Response, next: NextFunction) => {
  resolve(req).then((u) => { if (u && !u.blocked) { req.userId = u.id; req.userRole = u.role; } next(); }).catch(next);
};
export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => requireAuth(req, _res, (error) => {
  if (error) return next(error);
  if (req.userRole !== 'ADMIN') return next(new AppError(403, 'FORBIDDEN'));
  next();
});
export const uid = (req: Request): string => { if (!req.userId) throw new AppError(401, 'UNAUTHORIZED'); return req.userId; };
