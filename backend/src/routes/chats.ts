import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { AppError } from '../lib/errors';
import { handler, requireAuth, uid } from '../middleware/auth';

export const chatsRouter = Router();
chatsRouter.use(requireAuth);

const person = { select: { id: true, firstName: true, lastName: true } } as const;
const fullName = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName.charAt(0)}.`;

async function mine(conversationId: string, userId: string) {
  const c = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: { buyer: person, seller: person, listing: { select: { id: true, title: true, priceKzt: true, status: true, images: { orderBy: { position: 'asc' }, take: 1 } } } },
  });
  if (!c || (c.buyerId !== userId && c.sellerId !== userId)) throw new AppError(404, 'NOT_FOUND');
  return c;
}

chatsRouter.get('/unread-count', handler(async (req) => ({
  count: await prisma.message.count({ where: { readAt: null, senderId: { not: uid(req) }, conversation: { OR: [{ buyerId: uid(req) }, { sellerId: uid(req) }] } } }),
})));

chatsRouter.get('/', handler(async (req) => {
  const me = uid(req);
  const convs = await prisma.conversation.findMany({
    where: { OR: [{ buyerId: me }, { sellerId: me }] }, orderBy: { updatedAt: 'desc' },
    include: { buyer: person, seller: person, listing: { select: { id: true, title: true, images: { orderBy: { position: 'asc' }, take: 1 } } }, messages: { orderBy: { createdAt: 'desc' }, take: 1 } },
  });
  const unread = await prisma.message.groupBy({
    by: ['conversationId'], _count: { _all: true },
    where: { conversationId: { in: convs.map((c) => c.id) }, readAt: null, senderId: { not: me } },
  });
  const unreadBy = new Map(unread.map((u) => [u.conversationId, u._count._all]));
  return convs.map((c) => {
    const other = c.buyerId === me ? c.seller : c.buyer;
    const last = c.messages[0];
    return {
      id: c.id, updatedAt: c.updatedAt, other: { id: other.id, name: fullName(other) },
      listing: { id: c.listing.id, title: c.listing.title, image: c.listing.images[0] ? `/uploads/${c.listing.images[0].filename}` : null },
      lastMessage: last ? { text: last.text, createdAt: last.createdAt, mine: last.senderId === me } : null,
      unread: unreadBy.get(c.id) ?? 0,
    };
  });
}));

chatsRouter.post('/', handler(async (req) => {
  const { listingId } = z.object({ listingId: z.string().min(1) }).parse(req.body);
  const l = await prisma.listing.findUnique({ where: { id: listingId }, select: { id: true, sellerId: true } });
  if (!l) throw new AppError(404, 'NOT_FOUND');
  if (l.sellerId === uid(req)) throw new AppError(400, 'OWN_LISTING');
  const c = await prisma.conversation.upsert({
    where: { listingId_buyerId: { listingId, buyerId: uid(req) } },
    create: { listingId, buyerId: uid(req), sellerId: l.sellerId }, update: {},
  });
  return { id: c.id };
}));

/** Сообщения диалога. Вызов отмечает входящие прочитанными; клиент опрашивает его каждые ~3 с. */
chatsRouter.get('/:id/messages', handler(async (req) => {
  const me = uid(req);
  const c = await mine(req.params.id, me);
  await prisma.message.updateMany({ where: { conversationId: c.id, senderId: { not: me }, readAt: null }, data: { readAt: new Date() } });
  const rows = await prisma.message.findMany({ where: { conversationId: c.id }, orderBy: { createdAt: 'desc' }, take: 200 });
  const other = c.buyerId === me ? c.seller : c.buyer;
  return {
    conversation: {
      id: c.id, other: { id: other.id, name: fullName(other) },
      listing: { id: c.listing.id, title: c.listing.title, priceKzt: c.listing.priceKzt, status: c.listing.status, image: c.listing.images[0] ? `/uploads/${c.listing.images[0].filename}` : null },
    },
    messages: rows.reverse().map((m) => ({ id: m.id, mine: m.senderId === me, text: m.text, createdAt: m.createdAt, read: !!m.readAt })),
  };
}));

chatsRouter.post('/:id/messages', handler(async (req) => {
  const me = uid(req);
  const { text } = z.object({ text: z.string().trim().min(1).max(2000) }).parse(req.body);
  const c = await mine(req.params.id, me);
  const [m] = await prisma.$transaction([
    prisma.message.create({ data: { conversationId: c.id, senderId: me, text } }),
    prisma.conversation.update({ where: { id: c.id }, data: { updatedAt: new Date() } }),
  ]);
  return { id: m.id, mine: true, text: m.text, createdAt: m.createdAt, read: false };
}));
