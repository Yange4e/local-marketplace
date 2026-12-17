import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CITIES } from './cities';
import { useAuth } from './auth';
import { getPosition } from './geo';

export interface Origin { lat: number; lng: number }
type Source = 'gps' | 'city' | 'profile';
type Status = 'idle' | 'loading' | 'ok' | 'denied' | 'error';
interface Loc { origin: Origin | null; source: Source | null; status: Status; refresh: () => Promise<void>; setCity: (id: string | null) => void; cityId: string | null }
const Ctx = createContext<Loc | null>(null);

const read = <T,>(key: string): T | null => { try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : null; } catch { return null; } };
const write = (key: string, v: unknown) => { try { if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } };

/** Источник геопозиции: GPS → выбранный вручную город → координаты из профиля. */
export function GeoProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [gps, setGps] = useState<Origin | null>(() => read<Origin>('lm_gps'));
  const [cityId, setCityId] = useState<string | null>(() => read<string>('lm_city'));
  const [status, setStatus] = useState<Status>('idle');

  const refresh = useCallback(async () => {
    setStatus('loading');
    try {
      const p = await getPosition();
      const o = { lat: p.latitude, lng: p.longitude };
      setGps(o); write('lm_gps', o); setStatus('ok');
    } catch (e) { setStatus((e as { code?: string }).code === 'GPS_DENIED' ? 'denied' : 'error'); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]); // однократная попытка при запуске

  const setCity = useCallback((id: string | null) => { setCityId(id); write('lm_city', id); }, []);

  const value = useMemo<Loc>(() => {
    const city = CITIES.find((c) => c.id === cityId);
    const profile = user && user.latitude != null && user.longitude != null ? { lat: user.latitude, lng: user.longitude } : null;
    const [origin, source]: [Origin | null, Source | null] = gps ? [gps, 'gps'] : city ? [{ lat: city.lat, lng: city.lng }, 'city'] : profile ? [profile, 'profile'] : [null, null];
    return { origin, source, status, refresh, setCity, cityId };
  }, [gps, cityId, user, status, refresh, setCity]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGeo(): Loc {
  const c = useContext(Ctx);
  if (!c) throw new Error('GeoProvider missing');
  return c;
}
