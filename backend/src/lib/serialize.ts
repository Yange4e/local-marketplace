import { Prisma } from '../generated/prisma/client';
import { haversine } from './geo';

export const listingInclude = {
  images: { orderBy: { position: 'asc' } },
  seller: { select: { id: true, firstName: true, lastName: true } },
} satisfies Prisma.ListingInclude;
export type ListingFull = Prisma.ListingGetPayload<{ include: typeof listingInclude }>;

export interface Origin { lat: number; lng: number }

export function listingDto(l: ListingFull, opts: { viewerId?: string; origin?: Origin; favorites?: Set<string> } = {}) {
  const isOwner = opts.viewerId === l.sellerId;
  return {
    id: l.id, title: l.title, description: l.description, priceKzt: l.priceKzt, category: l.category,
    condition: l.condition, status: l.status, city: l.city, attributes: l.attributes, dealType: l.dealType, reserved: l.reserved, createdAt: l.createdAt, updatedAt: l.updatedAt,
    images: l.images.map((i) => ({ id: i.id, url: `/uploads/${i.filename}` })),
    distanceM: opts.origin ? Math.round(haversine(opts.origin.lat, opts.origin.lng, l.latitude, l.longitude)) : null,
    latitude: Math.round(l.latitude * 1000) / 1000, longitude: Math.round(l.longitude * 1000) / 1000,
    isFavorite: opts.favorites?.has(l.id) ?? false,
    isOwner,
    seller: { id: l.seller.id, name: `${l.seller.firstName} ${l.seller.lastName.charAt(0)}.` },
    // точные координаты видит только владелец (остальным — расстояние)
    ...(isOwner ? { latitude: l.latitude, longitude: l.longitude } : {}),
  };
}

export const userDto = (u: { id: string; firstName: string; lastName: string; phone: string; email: string; city: string; latitude: number | null; longitude: number | null }) => ({
  id: u.id, firstName: u.firstName, lastName: u.lastName, phone: u.phone, email: u.email, city: u.city, latitude: u.latitude, longitude: u.longitude,
});
