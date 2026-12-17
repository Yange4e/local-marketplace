import { ChevronLeft, ChevronRight, Heart, ImageOff, MapPin, MessageCircle, Pencil, Trash2, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ErrorNote, Spinner, useLoad } from '../components/ui';
import { useI18n } from '../i18n';
import { api, assetUrl, fallbackAsset, qs } from '../lib/api';
import { useAuth } from '../lib/auth';
import { formatPrice, timeAgo } from '../lib/format';
import { formatDistance } from '../lib/geo';
import { useGeo } from '../lib/location';
import { Listing } from '../lib/types';
import { useUploads } from '../lib/uploads';

export default function ListingDetail() {
  const { id = '' } = useParams();
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { origin } = useGeo();
  const { version } = useUploads();
  const nav = useNavigate();
  const lat = origin ? Number(origin.lat.toFixed(4)) : undefined;
  const lng = origin ? Number(origin.lng.toFixed(4)) : undefined;
  const { data, error, loading, setData } = useLoad(() => api<Listing>(`/listings/${id}${qs({ lat, lng })}`), [id, lat, lng, version]);
  const [idx, setIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<unknown>(null);

  useEffect(() => { setIdx(0); }, [id]);

  if (loading && !data) return <Spinner />;
  if (error || !data) return <ErrorNote error={error} />;
  const l = data;
  const imgs = l.images;
  const cur = imgs[Math.min(idx, imgs.length - 1)];

  const guard = async (fn: () => Promise<void>) => {
    if (!user) { nav('/login'); return; }
    setBusy(true); setActionError(null);
    try { await fn(); } catch (e) { setActionError(e); } finally { setBusy(false); }
  };
  const write = () => guard(async () => { const r = await api<{ id: string }>('/conversations', { method: 'POST', body: { listingId: l.id } }); nav(`/chats/${r.id}`); });
  const fav = () => guard(async () => { const next = !l.isFavorite; setData({ ...l, isFavorite: next }); try { await api(`/favorites/${l.id}`, { method: next ? 'PUT' : 'DELETE' }); } catch (e) { setData(l); throw e; } });
  const toggleSold = () => guard(async () => { setData(await api<Listing>(`/listings/${l.id}`, { method: 'PATCH', body: { status: l.status === 'SOLD' ? 'ACTIVE' : 'SOLD' } })); });
  const toggleReserved = () => guard(async () => { setData(await api<Listing>(`/listings/${l.id}`, { method: 'PATCH', body: { reserved: !l.reserved } })); });
  const remove = () => guard(async () => { if (!window.confirm(t('a.confirmDelete'))) return; await api(`/listings/${l.id}`, { method: 'DELETE' }); nav('/profile'); });

  return (
    <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-[1.15fr_1fr]">
      <section className="space-y-3">
        <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-sky-soft">
          {cur ? <img src={assetUrl(cur.url)} onError={(e) => fallbackAsset(e, cur.url)} alt={l.title} className="h-full w-full object-cover" />
            : <div className="grid h-full w-full place-items-center text-ink/30"><ImageOff className="mx-auto h-10 w-10" /></div>}
          {imgs.length > 1 && (<>
            <button aria-label="prev" onClick={() => setIdx((i) => (i - 1 + imgs.length) % imgs.length)} className="glass absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full"><ChevronLeft className="h-5 w-5" /></button>
            <button aria-label="next" onClick={() => setIdx((i) => (i + 1) % imgs.length)} className="glass absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full"><ChevronRight className="h-5 w-5" /></button>
          </>)}
          {l.status === 'SOLD' && <span className="absolute left-3 top-3 rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white">{t('status.SOLD')}</span>}
        </div>
        {imgs.length > 1 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {imgs.map((im, i) => (
              <button key={im.id} onClick={() => setIdx(i)} aria-label={`${i + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-2 transition ${i === idx ? 'ring-ink' : 'ring-transparent opacity-70'}`}>
                <img src={assetUrl(im.url)} onError={(e) => fallbackAsset(e, im.url)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-5">
        <div>
          <div className="text-3xl font-extrabold tracking-tight">{formatPrice(l.priceKzt)}</div>
          <h1 className="mt-1.5 text-xl font-bold leading-snug">{l.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {l.distanceM !== null && <span className="tag"><MapPin className="mr-1 h-3.5 w-3.5" />{formatDistance(l.distanceM)}</span>}
            <span className="rounded-full bg-sky-soft px-2.5 py-1 text-xs font-bold">{l.city}</span>
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold ring-1 ring-ink/10">{t(`cond.${l.condition}`)}</span>
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold ring-1 ring-ink/10">{t(`cat.${l.category}`)}</span>
          </div>
        </div>

        {l.status === 'SOLD' && <div className="rounded-2xl bg-ink px-4 py-3 text-sm font-bold text-white">{t('d.soldBanner')}</div>}
        {l.reserved && <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-900">Брондалған / Забронировано</div>}
        {l.attributes && Object.keys(l.attributes).length > 0 && <div className="card grid grid-cols-2 gap-3 p-4">{Object.entries(l.attributes).map(([key, value]) => <div key={key}><div className="text-xs text-ink/50">{key}</div><div className="font-semibold">{value}</div></div>)}</div>}
        {l.dealType && <div className="tag">{({ SALE: 'Только продажа', NEGOTIABLE: 'Торг уместен', EXCHANGE: 'Только обмен', SALE_OR_EXCHANGE: 'Продажа или обмен' } as Record<string, string>)[l.dealType]}</div>}
        <ErrorNote error={actionError} />

        {l.isOwner ? (
          <div className="card space-y-3 p-4">
            <p className="text-sm font-semibold text-ink/60">{t('d.ownerHint')}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <Link to={`/edit/${l.id}`} className="btn-ink"><Pencil className="h-4 w-4" />{t('a.edit')}</Link>
              <button className="btn-ghost" disabled={busy} onClick={() => void toggleSold()}>{l.status === 'SOLD' ? t('a.reactivate') : t('a.markSold')}</button>
              <button className="btn-ghost sm:col-span-2" disabled={busy} onClick={() => void toggleReserved()}>{l.reserved ? 'Снять бронь' : 'Забронировать'}</button>
              <button className="btn-danger sm:col-span-2" disabled={busy} onClick={() => void remove()}><Trash2 className="h-4 w-4" />{t('a.delete')}</button>
            </div>
          </div>
        ) : (
          <div className="flex gap-2">
            <button className="btn-ink flex-1" disabled={busy} onClick={() => void write()}><MessageCircle className="h-5 w-5" />{t('d.write')}</button>
            <button className="glass-btn !h-12 !w-12 !px-0" aria-label={t('nav.favorites')} aria-pressed={l.isFavorite} onClick={() => void fav()}><Heart className={`h-5 w-5 ${l.isFavorite ? 'fill-ink' : ''}`} /></button>
          </div>
        )}

        <div className="card p-4">
          <div className="label">{t('d.description')}</div>
          <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink/85">{l.description || t('d.noDescription')}</p>
        </div>
        <div className="flex items-center gap-3 text-sm text-ink/60">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-lime-soft text-forest"><User className="h-5 w-5" /></span>
          <div><div className="font-bold text-ink">{l.seller.name}</div><div>{t('d.published')}: {timeAgo(l.createdAt, lang)}</div></div>
        </div>
      </section>
    </div>
  );
}
