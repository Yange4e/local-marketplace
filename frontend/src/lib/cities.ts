export interface City { id: string; kk: string; ru: string; lat: number; lng: number }

export const CITIES: City[] = [
  { id: 'almaty', kk: 'Алматы', ru: 'Алматы', lat: 43.2389, lng: 76.8897 },
  { id: 'astana', kk: 'Астана', ru: 'Астана', lat: 51.1694, lng: 71.4491 },
  { id: 'shymkent', kk: 'Шымкент', ru: 'Шымкент', lat: 42.3417, lng: 69.5901 },
  { id: 'karaganda', kk: 'Қарағанды', ru: 'Караганда', lat: 49.8047, lng: 73.1094 },
  { id: 'aktobe', kk: 'Ақтөбе', ru: 'Актобе', lat: 50.2839, lng: 57.167 },
  { id: 'kyzylorda', kk: 'Қызылорда', ru: 'Кызылорда', lat: 44.8488, lng: 65.4823 },
  { id: 'atyrau', kk: 'Атырау', ru: 'Атырау', lat: 47.0945, lng: 51.9238 },
  { id: 'aktau', kk: 'Ақтау', ru: 'Актау', lat: 43.65, lng: 51.15 },
  { id: 'pavlodar', kk: 'Павлодар', ru: 'Павлодар', lat: 52.2873, lng: 76.9674 },
  { id: 'oskemen', kk: 'Өскемен', ru: 'Усть-Каменогорск', lat: 49.9483, lng: 82.6286 },
  { id: 'semey', kk: 'Семей', ru: 'Семей', lat: 50.4111, lng: 80.2275 },
  { id: 'kostanay', kk: 'Қостанай', ru: 'Костанай', lat: 53.2144, lng: 63.6246 },
  { id: 'petropavl', kk: 'Петропавл', ru: 'Петропавловск', lat: 54.8667, lng: 69.15 },
  { id: 'oral', kk: 'Орал', ru: 'Уральск', lat: 51.2333, lng: 51.3667 },
  { id: 'taraz', kk: 'Тараз', ru: 'Тараз', lat: 42.9, lng: 71.3667 },
  { id: 'kokshetau', kk: 'Көкшетау', ru: 'Кокшетау', lat: 53.2833, lng: 69.4 },
  { id: 'taldykorgan', kk: 'Талдықорған', ru: 'Талдыкорган', lat: 45.0156, lng: 78.3739 },
  { id: 'turkistan', kk: 'Түркістан', ru: 'Туркестан', lat: 43.2973, lng: 68.2517 },
  { id: 'zhezkazgan', kk: 'Жезқазған', ru: 'Жезказган', lat: 47.7833, lng: 67.7667 },
];

/** Ближайший город по координатам (для подписи «Қала» у объявления, найденного по GPS). */
export function nearestCity(lat: number, lng: number): City {
  let best = CITIES[0];
  let bd = Infinity;
  for (const c of CITIES) {
    const d = (c.lat - lat) ** 2 + ((c.lng - lng) * Math.cos((lat * Math.PI) / 180)) ** 2;
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}
