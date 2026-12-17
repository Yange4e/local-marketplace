export const CATEGORIES = ['electronics', 'fashion', 'home', 'auto', 'kids', 'sport', 'books', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];
export const CONDITIONS = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'] as const;
export type Condition = (typeof CONDITIONS)[number];
export type ListingStatus = 'ACTIVE' | 'SOLD';

export interface User { id: string; firstName: string; lastName: string; phone: string; email: string; city: string; latitude: number | null; longitude: number | null; role?: string }
export interface ListingImage { id: string; url: string }
export interface Listing {
  id: string; title: string; description: string; priceKzt: number; category: Category; condition: Condition; status: ListingStatus;
  city: string; attributes?: Record<string, string | number | boolean>; dealType?: string; reserved?: boolean; createdAt: string; updatedAt: string; images: ListingImage[]; distanceM: number | null; isFavorite: boolean; isOwner: boolean;
  seller: { id: string; name: string }; latitude?: number; longitude?: number;
}
export interface ListingPage { items: Listing[]; total: number; page: number; pageSize: number }
export interface ConversationItem {
  id: string; updatedAt: string; other: { id: string; name: string }; listing: { id: string; title: string; image: string | null };
  lastMessage: { text: string; createdAt: string; mine: boolean } | null; unread: number;
}
export interface ChatMessage { id: string; mine: boolean; text: string; createdAt: string; read: boolean }
export interface ChatView {
  conversation: { id: string; other: { id: string; name: string }; listing: { id: string; title: string; priceKzt: number; status: ListingStatus; image: string | null } };
  messages: ChatMessage[];
}
