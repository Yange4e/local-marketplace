import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { AppError } from '../lib/errors';
import { listingDto, listingInclude } from '../lib/serialize';
import { handler, requireAuth, uid } from '../middleware/auth';

export const favoritesRouter = Router();
favoritesRouter.use(requireAuth);

favoritesRouter.get('/', handler(async (req) => {
  const q = z.object({ lat: z.coerce.number().min(-90).max(90).optional(), lng: z.coerce.number().min(-180).max(180).optional() }).parse(req.query);
  const rows = await prisma.favorite.findMany({ where: { userId: uid(req) }, orderBy: { createdAt: 'desc' }, include: { listing: { include: listingInclude } } });
  const origin = q.lat !== undefined && q.lng !== undefined ? { lat: q.lat, lng: q.lng } : undefined;
  const favorites = new Set(rows.map((r) => r.listingId));
  return rows.map((r) => listingDto(r.listing, { viewerId: uid(req), origin, favorites }));
}));

favoritesRouter.put('/:listingId', handler(async (req) => {
  const exists = await prisma.listing.findUnique({ where: { id: req.params.listingId }, select: { id: true } });
  if (!exists) throw new AppError(404, 'NOT_FOUND');
  await prisma.favorite.upsert({
    where: { userId_listingId: { userId: uid(req), listingId: req.params.listingId } },
    create: { userId: uid(req), listingId: req.params.listingId }, update: {},
  });
  return { ok: true };
}));

favoritesRouter.delete('/:listingId', handler(async (req) => {
  await prisma.favorite.deleteMany({ where: { userId: uid(req), listingId: req.params.listingId } });
  return { ok: true };
}));
