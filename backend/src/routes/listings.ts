import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { CATEGORIES, CONDITIONS } from '../constants';
import { config } from '../config';
import { prisma } from '../db';
import { AppError } from '../lib/errors';
import { boundingBox, haversine } from '../lib/geo';
import { listingDto, listingInclude, Origin } from '../lib/serialize';
import { handler, optionalAuth, requireAuth, uid } from '../middleware/auth';
import { looksLikeImage, removeFile, upload } from '../middleware/upload';
import { Prisma } from '../generated/prisma/client';

const num = z.coerce.number();
const searchSchema = z.object({
  lat: num.min(-90).max(90).optional(), lng: num.min(-180).max(180).optional(), radiusKm: num.positive().max(20000).optional(),
  category: z.enum(CATEGORIES).optional(), q: z.string().trim().max(100).optional(),
  sort: z.enum(['nearest', 'new', 'price_asc', 'price_desc']).default('new'),
  minPrice: num.int().min(0).optional(), maxPrice: num.int().min(0).optional(),
  dealType: z.enum(['SALE', 'NEGOTIABLE', 'EXCHANGE', 'SALE_OR_EXCHANGE']).optional(),
  page: num.int().min(1).default(1), pageSize: num.int().min(1).max(50).default(20),
});
const originOf = (q: { lat?: number; lng?: number }): Origin | undefined => (q.lat !== undefined && q.lng !== undefined ? { lat: q.lat, lng: q.lng } : undefined);

const body = z.object({
  title: z.string().trim().min(3).max(120), description: z.string().trim().max(4000),
  priceKzt: z.number().int().min(0).max(1_000_000_000), category: z.enum(CATEGORIES), condition: z.enum(CONDITIONS),
  latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), city: z.string().trim().min(2).max(80),
  attributes: z.record(z.string(), z.union([z.string().max(200), z.number(), z.boolean()])).default({}),
  dealType: z.enum(['SALE', 'NEGOTIABLE', 'EXCHANGE', 'SALE_OR_EXCHANGE']).default('SALE'),
});
const patchSchema = body.partial().extend({ status: z.enum(['ACTIVE', 'SOLD']).optional(), reserved: z.boolean().optional() });

async function favoritesOf(userId: string | undefined, ids: string[]) {
  if (!userId || ids.length === 0) return new Set<string>();
  const f = await prisma.favorite.findMany({ where: { userId, listingId: { in: ids } }, select: { listingId: true } });
  return new Set(f.map((x) => x.listingId));
}

/** Проверка владельца ДО приёма файла (чтобы чужие загрузки не попадали на диск). */
const ownListing = (req: Request, _res: Response, next: NextFunction) => {
  prisma.listing.findUnique({ where: { id: req.params.id }, select: { sellerId: true, _count: { select: { images: true } } } })
    .then((l) => {
      if (!l) throw new AppError(404, 'NOT_FOUND');
      if (l.sellerId !== req.userId) throw new AppError(403, 'FORBIDDEN');
      if (l._count.images >= config.maxImages) throw new AppError(409, 'TOO_MANY_IMAGES', { max: config.maxImages });
      next();
    }).catch(next);
};

export const listingsRouter = Router();

listingsRouter.get('/', optionalAuth, handler(async (req) => {
  const q = searchSchema.parse(req.query);
  const origin = originOf(q);
  const where: Prisma.ListingWhereInput = { status: 'ACTIVE' };
  if (q.category) where.category = q.category;
  if (q.dealType) where.dealType = q.dealType;
  if (q.minPrice !== undefined || q.maxPrice !== undefined) where.priceKzt = { gte: q.minPrice, lte: q.maxPrice };
  if (q.q) where.OR = [{ title: { contains: q.q, mode: 'insensitive' } }, { description: { contains: q.q, mode: 'insensitive' } }];
  if (origin && q.radiusKm) {
    const bb = boundingBox(origin.lat, origin.lng, q.radiusKm);
    where.latitude = { gte: bb.minLat, lte: bb.maxLat };
    where.longitude = { gte: bb.minLng, lte: bb.maxLng };
  }
  const orderBy: Prisma.ListingOrderByWithRelationInput = q.sort === 'price_asc' ? { priceKzt: 'asc' } : q.sort === 'price_desc' ? { priceKzt: 'desc' } : { createdAt: 'desc' };
  // кандидаты (до 1000) → точное расстояние по Хаверсину → фильтр радиуса → сортировка → страница
  const rows = await prisma.listing.findMany({ where, orderBy, take: 1000, include: listingInclude });
  let items = rows.map((l) => ({ l, d: origin ? haversine(origin.lat, origin.lng, l.latitude, l.longitude) : null }));
  if (origin && q.radiusKm) items = items.filter((x) => (x.d ?? 0) <= q.radiusKm! * 1000);
  if (origin && q.sort === 'nearest') items.sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
  const total = items.length;
  const page = items.slice((q.page - 1) * q.pageSize, q.page * q.pageSize).map((x) => x.l);
  const favs = await favoritesOf(req.userId, page.map((l) => l.id));
  return { items: page.map((l) => listingDto(l, { viewerId: req.userId, origin, favorites: favs })), total, page: q.page, pageSize: q.pageSize };
}));

listingsRouter.get('/mine', requireAuth, handler(async (req) => {
  const rows = await prisma.listing.findMany({ where: { sellerId: uid(req) }, orderBy: { createdAt: 'desc' }, include: listingInclude });
  return rows.map((l) => listingDto(l, { viewerId: uid(req) }));
}));

listingsRouter.get('/:id', optionalAuth, handler(async (req) => {
  const origin = originOf(z.object({ lat: num.optional(), lng: num.optional() }).parse(req.query));
  const l = await prisma.listing.findUnique({ where: { id: req.params.id }, include: listingInclude });
  if (!l) throw new AppError(404, 'NOT_FOUND');
  return listingDto(l, { viewerId: req.userId, origin, favorites: await favoritesOf(req.userId, [l.id]) });
}));

listingsRouter.post('/', requireAuth, handler(async (req) => {
  const b = body.parse(req.body);
  const l = await prisma.listing.create({ data: { ...b, sellerId: uid(req) }, include: listingInclude });
  return listingDto(l, { viewerId: uid(req) });
}));

listingsRouter.patch('/:id', requireAuth, handler(async (req) => {
  const b = patchSchema.parse(req.body);
  const cur = await prisma.listing.findUnique({ where: { id: req.params.id }, select: { sellerId: true } });
  if (!cur) throw new AppError(404, 'NOT_FOUND');
  if (cur.sellerId !== uid(req)) throw new AppError(403, 'FORBIDDEN');
  const l = await prisma.listing.update({ where: { id: req.params.id }, data: b, include: listingInclude });
  return listingDto(l, { viewerId: uid(req) });
}));

listingsRouter.delete('/:id', requireAuth, handler(async (req) => {
  const cur = await prisma.listing.findUnique({ where: { id: req.params.id }, include: { images: true } });
  if (!cur) throw new AppError(404, 'NOT_FOUND');
  if (cur.sellerId !== uid(req)) throw new AppError(403, 'FORBIDDEN');
  await prisma.listing.delete({ where: { id: cur.id } });
  await Promise.all(cur.images.map((i) => removeFile(i.filename)));
  return { ok: true };
}));

listingsRouter.post('/:id/images', requireAuth, ownListing, upload.single('image'), handler(async (req) => {
  if (!req.file) throw new AppError(400, 'NO_FILE');
  if (!looksLikeImage(req.file.path)) { await removeFile(req.file.filename); throw new AppError(415, 'UNSUPPORTED_FILE_TYPE'); }
  const position = await prisma.listingImage.count({ where: { listingId: req.params.id } });
  const img = await prisma.listingImage.create({ data: { listingId: req.params.id, filename: req.file.filename, position } });
  return { id: img.id, url: `/uploads/${img.filename}` };
}));

listingsRouter.delete('/:id/images/:imageId', requireAuth, handler(async (req) => {
  const img = await prisma.listingImage.findUnique({ where: { id: req.params.imageId }, include: { listing: { select: { sellerId: true } } } });
  if (!img || img.listingId !== req.params.id) throw new AppError(404, 'NOT_FOUND');
  if (img.listing.sellerId !== uid(req)) throw new AppError(403, 'FORBIDDEN');
  await prisma.listingImage.delete({ where: { id: img.id } });
  await removeFile(img.filename);
  return { ok: true };
}));
