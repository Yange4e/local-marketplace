import { Heart, ImageOff, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { api, assetUrl, fallbackAsset } from '../lib/api';
import { useAuth } from '../lib/auth';
import { formatPrice } from '../lib/format';
import { formatDistance } from '../lib/geo';
import { Listing } from '../lib/types';

export default function ListingCard({ l, onChange }: { l: Listing; onChange?: (l: Listing) => void }) {
  const { t } = useI18n();
  const { user } = useAuth();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const img = l.images[0];

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { nav('/login'); return; }
    if (busy) return;
    setBusy(true);
    const next = !l.isFavorite;
    onChange?.({ ...l, isFavorite: next }); // оптимистично
    try { await api(`/favorites/${l.id}`, { method: next ? 'PUT' : 'DELETE' }); } catch { onChange?.({ ...l, isFavorite: !next }); } finally { setBusy(false); }
  };

  return (
    <Link to={`/listing/${l.id}`} className="group block overflow-hidden rounded-card bg-white ring-1 ring-ink/5 transition hover:ring-ink/15">
      <div className="relative aspect-[4/3] bg-sky-soft">
        {img ? <img src={assetUrl(img.url)} onError={(e) => fallbackAsset(e, img.url)} alt={l.title} loading="lazy" className="h-full w-full object-cover" />
          : <div className="grid h-full w-full place-items-center text-ink/30"><ImageOff className="h-8 w-8" /></div>}
        <button onClick={toggle} aria-label={t('nav.favorites')} aria-pressed={l.isFavorite}
          className="glass absolute right-2.5 top-2.5 grid h-10 w-10 place-items-center rounded-full transition active:scale-90">
          <Heart className={`h-5 w-5 ${l.isFavorite ? 'fill-ink text-ink' : 'text-ink/70'}`} />
        </button>
        {l.status === 'SOLD' && <span className="absolute left-2.5 top-2.5 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">{t('status.SOLD')}</span>}
      </div>
      <div className="space-y-1.5 p-3.5">
        <div className="text-lg font-extrabold leading-none tracking-tight">{formatPrice(l.priceKzt)}</div>
        <div className="line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 text-ink/80">{l.title}</div>
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {l.distanceM !== null
            ? <span className="tag"><MapPin className="mr-1 h-3 w-3" />{formatDistance(l.distanceM)}</span>
            : <span className="text-xs font-semibold text-ink/50">{l.city}</span>}
          <span className="text-xs font-semibold text-ink/45">{t(`cond.${l.condition}`)}</span>
        </div>
      </div>
    </Link>
  );
}
