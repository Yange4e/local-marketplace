import bcrypt from 'bcryptjs';
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../config';
import { prisma } from '../db';
import { AppError } from '../lib/errors';
import { userDto } from '../lib/serialize';
import { handler, requireAuth, uid } from '../middleware/auth';

const phone = z.string().trim().regex(/^\+?[0-9\s()-]{7,20}$/);
const coord = { latitude: z.number().min(-90).max(90).nullable().optional(), longitude: z.number().min(-180).max(180).nullable().optional() };
const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(60), lastName: z.string().trim().min(1).max(60), phone,
  email: z.string().trim().toLowerCase().email().max(120), password: z.string().min(8).max(100), city: z.string().trim().min(2).max(80), ...coord,
});
const sign = (id: string) => jwt.sign({ sub: id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'] });

const attempts = new Map<string, { n: number; reset: number }>();

export const authRouter = Router();

authRouter.post('/register', handler(async (req) => {
  const b = registerSchema.parse(req.body);
  if (await prisma.user.findUnique({ where: { email: b.email } })) throw new AppError(409, 'EMAIL_TAKEN');
  const user = await prisma.user.create({
    data: { firstName: b.firstName, lastName: b.lastName, phone: b.phone, email: b.email, city: b.city, latitude: b.latitude ?? null, longitude: b.longitude ?? null, passwordHash: await bcrypt.hash(b.password, 10) },
  });
  return { token: sign(user.id), user: userDto(user) };
}));

authRouter.post('/login', handler(async (req) => {
  const key = req.ip ?? 'ip';
  const a = attempts.get(key);
  if (a && a.reset > Date.now() && a.n >= 20) throw new AppError(429, 'TOO_MANY_ATTEMPTS');
  const b = z.object({ email: z.string().trim().toLowerCase().min(1), password: z.string().min(1) }).parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: b.email } });
  if (!user || user.blocked || !(await bcrypt.compare(b.password, user.passwordHash))) {
    const cur = a && a.reset > Date.now() ? a : { n: 0, reset: Date.now() + 60000 };
    attempts.set(key, { n: cur.n + 1, reset: cur.reset });
    throw new AppError(401, 'INVALID_CREDENTIALS');
  }
  attempts.delete(key);
  return { token: sign(user.id), user: userDto(user) };
}));

authRouter.get('/me', requireAuth, handler(async (req) => {
  const user = await prisma.user.findUnique({ where: { id: uid(req) } });
  if (!user) throw new AppError(401, 'UNAUTHORIZED');
  return { user: userDto(user) };
}));

authRouter.patch('/me', requireAuth, handler(async (req) => {
  const b = registerSchema.pick({ firstName: true, lastName: true, phone: true, city: true }).extend(coord).partial().parse(req.body);
  const user = await prisma.user.update({ where: { id: uid(req) }, data: b });
  return { user: userDto(user) };
}));
