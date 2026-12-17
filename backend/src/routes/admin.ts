import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { AppError } from '../lib/errors';
import { handler, requireAdmin } from '../middleware/auth';

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get('/users', handler(async () => prisma.user.findMany({ select: { id: true, firstName: true, lastName: true, email: true, role: true, blocked: true, createdAt: true }, orderBy: { createdAt: 'desc' } })));
adminRouter.patch('/users/:id', handler(async (req) => {
  const body = z.object({ blocked: z.boolean().optional(), role: z.enum(['USER', 'ADMIN']).optional() }).parse(req.body);
  if (req.params.id === req.userId && (body.blocked || body.role === 'USER')) throw new AppError(400, 'CANNOT_CHANGE_OWN_ADMIN');
  return prisma.user.update({ where: { id: req.params.id }, data: body, select: { id: true, email: true, role: true, blocked: true } });
}));
adminRouter.delete('/users/:id', handler(async (req) => {
  if (req.params.id === req.userId) throw new AppError(400, 'CANNOT_DELETE_SELF');
  await prisma.user.delete({ where: { id: req.params.id } });
  return { ok: true };
}));
adminRouter.get('/listings', handler(async () => prisma.listing.findMany({ include: { seller: { select: { email: true } } }, orderBy: { createdAt: 'desc' } })));
adminRouter.delete('/listings/:id', handler(async (req) => { await prisma.listing.delete({ where: { id: req.params.id } }); return { ok: true }; }));
