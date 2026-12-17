export const CATEGORIES = ['electronics', 'fashion', 'home', 'auto', 'kids', 'sport', 'books', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];
export const CONDITIONS = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'] as const;
