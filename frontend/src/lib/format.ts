export const formatPrice = (n: number) => `${n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ')} ₸`;

export function timeAgo(iso: string, lang: 'kk' | 'ru'): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const u = lang === 'kk' ? { m: 'мин бұрын', h: 'сағ бұрын', d: 'күн бұрын', now: 'жаңа ғана' } : { m: 'мин назад', h: 'ч назад', d: 'дн назад', now: 'только что' };
  if (s < 60) return u.now;
  if (s < 3600) return `${Math.floor(s / 60)} ${u.m}`;
  if (s < 86400) return `${Math.floor(s / 3600)} ${u.h}`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} ${u.d}`;
  return new Date(iso).toLocaleDateString(lang === 'kk' ? 'kk-KZ' : 'ru-RU');
}
export const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
