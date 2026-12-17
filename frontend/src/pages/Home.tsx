import { Loader2, LocateFixed, MapPin, Search, SearchX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import ListingCard from '../components/ListingCard';
import ListingsMap from '../components/ListingsMap';
import { EmptyState, ErrorNote, Spinner } from '../components/ui';
import { useI18n } from '../i18n';
import { api, qs } from '../lib/api';
import { CITIES } from '../lib/cities';
import { useGeo } from '../lib/location';
import { CATEGORIES, Category, Listing, ListingPage } from '../lib/types';

type Sort = 'nearest' | 'new' | 'price_asc' | 'price_desc';
const RADII = [1, 3, 5, 10, 0];

export default function Home() {
  const { t, lang } = useI18n();
  const { origin, source, status, refresh, setCity, cityId } = useGeo();
  const [q, setQ] = useState('');
  const [debQ, setDebQ] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [radius, setRadius] = useState(0);
  const [dealType, setDealType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<Sort | null>(null); // null — выбор по умолчанию
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [items, setItems] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const req = useRef(0);

  useEffect(() => { const id = setTimeout(() => setDebQ(q), 350); return () => clearTimeout(id); }, [q]);

  const effectiveSort: Sort = sort ?? (origin ? 'nearest' : 'new');
  const sortValue: Sort = effectiveSort === 'nearest' && !origin ? 'new' : effectiveSort;
  const lat = origin ? Number(origin.lat.toFixed(4)) : undefined;
  const lng = origin ? Number(origin.lng.toFixed(4)) : undefined;

  const fetchPage = useCallback(async (p: number) => {
    const my = ++req.current;
    try {
      const r = await api<ListingPage>(`/listings${qs({ q: debQ, category, lat, lng, radiusKm: origin && radius ? radius : undefined, sort: sortValue, dealType, minPrice: minPrice || undefined, maxPrice: maxPrice || undefined, page: p, pageSize: 20 })}`);
      if (my !== req.current) return;
      setItems((xs) => (p === 1 ? r.items : [...xs, ...r.items])); setTotal(r.total); setPage(p); setError(null);
    } catch (e) { if (my === req.current) setError(e); } finally { if (my === req.current) { setLoading(false); setMore(false); } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debQ, category, lat, lng, radius, sortValue, dealType, minPrice, maxPrice]);

  useEffect(() => { setLoading(true); void fetchPage(1); }, [fetchPage]);

  const sources = { gps: t('loc.gps'), city: t('loc.city'), profile: t('loc.profile') };

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/40" />
        <input className="input !rounded-full !pl-12" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('home.search')} aria-label={t('home.search')} />
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        <button className={`chip ${category === '' ? 'bg-ink text-white' : 'bg-white text-ink/70 ring-1 ring-ink/10'}`} onClick={() => setCategory('')}>{t('home.all')}</button>
        {CATEGORIES.map((c) => (
          <button key={c} className={`chip ${category === c ? 'bg-forest text-white' : 'bg-white text-ink/70 ring-1 ring-ink/10'}`} onClick={() => setCategory(c)}>{t(`cat.${c}`)}</button>
        ))}
      </div>

      {!origin && (
        <div className="card flex flex-wrap items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-sky-soft"><MapPin className="h-5 w-5" /></span>
          <div className="min-w-[180px] flex-1"><div className="text-sm font-bold">{status === 'denied' ? t('loc.denied') : t('loc.hint')}</div></div>
          <select className="input !min-h-[44px] !w-auto" value={cityId ?? ''} onChange={(e) => setCity(e.target.value || null)} aria-label={t('loc.chooseCity')}>
            <option value="">{t('loc.chooseCity')}</option>
            {CITIES.map((c) => <option key={c.id} value={c.id}>{lang === 'kk' ? c.kk : c.ru}</option>)}
          </select>
          <button className="btn-ink !min-h-[44px]" onClick={() => void refresh()} disabled={status === 'loading'}>
            {status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}{status === 'loading' ? t('loc.loading') : t('loc.enable')}
          </button>
        </div>
      )}

      {/* плавающая панель фильтров — Liquid Glass */}
      <div className="glass sticky top-[76px] z-20 flex flex-wrap items-center gap-2 rounded-[26px] p-2">
        <input className="input !min-h-[38px] !w-28 !rounded-full" inputMode="numeric" placeholder="Цена от" value={minPrice} onChange={(e) => setMinPrice(e.target.value.replace(/\D/g, ''))} />
        <input className="input !min-h-[38px] !w-28 !rounded-full" inputMode="numeric" placeholder="Цена до" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ''))} />
        <select className="input !min-h-[38px] !w-auto !rounded-full" value={dealType} onChange={(e) => setDealType(e.target.value)}><option value="">Любая сделка</option><option value="SALE">Продажа</option><option value="NEGOTIABLE">Торг</option><option value="EXCHANGE">Обмен</option><option value="SALE_OR_EXCHANGE">Продажа/обмен</option></select>
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto" role="group" aria-label={t('radius.label')}>
          {RADII.map((r) => (
            <button key={r} disabled={!origin} onClick={() => setRadius(r)} aria-pressed={radius === r}
              className={`chip !min-h-[38px] !px-3.5 disabled:opacity-40 ${radius === r ? 'bg-ink text-white' : 'text-ink/70 hover:bg-white/70'}`}>{r === 0 ? t('radius.all') : `${r} км`}</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {origin && source && <button onClick={() => void refresh()} className="glass-btn !min-h-[38px] !px-3 text-xs" title={t('loc.enable')}><LocateFixed className="h-3.5 w-3.5" />{sources[source]}</button>}
          <select className="min-h-[38px] rounded-full bg-white/70 px-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky" value={sortValue} onChange={(e) => setSort(e.target.value as Sort)} aria-label="sort">
            {(['nearest', 'new', 'price_asc', 'price_desc'] as Sort[]).map((s) => <option key={s} value={s} disabled={s === 'nearest' && !origin}>{t(`sort.${s}`)}</option>)}
          </select>
        </div>
      </div>

      <ErrorNote error={error} />
      <div className="flex justify-end gap-2"><button className={`glass-btn ${viewMode === 'list' ? 'bg-ink text-white' : ''}`} onClick={() => setViewMode('list')}>Тізім / Список</button><button className={`glass-btn ${viewMode === 'map' ? 'bg-ink text-white' : ''}`} onClick={() => setViewMode('map')}>Карта</button></div>
      {loading ? <Spinner /> : items.length === 0 ? <EmptyState icon={<SearchX className="h-7 w-7" />} text={t('list.empty')} /> : (
        <>
          <p className="text-sm font-semibold text-ink/50">{t('list.found', { n: total })}</p>
          {viewMode === 'map' && <ListingsMap items={items} origin={origin} radius={radius} />}
          {viewMode === 'list' && <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {items.map((l) => <ListingCard key={l.id} l={l} onChange={(nl) => setItems((xs) => xs.map((x) => (x.id === nl.id ? nl : x)))} />)}
          </div>
          {items.length < total && (
            <div className="flex justify-center pt-2"><button className="btn-ghost" disabled={more} onClick={() => { setMore(true); void fetchPage(page + 1); }}>{more ? <Loader2 className="h-4 w-4 animate-spin" /> : t('list.more')}</button></div>
          )}
          </>}
        </>
      )}
    </div>
  );
}
