import { Heart } from 'lucide-react';
import ListingCard from '../components/ListingCard';
import { EmptyState, ErrorNote, Spinner, useLoad } from '../components/ui';
import { useI18n } from '../i18n';
import { api, qs } from '../lib/api';
import { useGeo } from '../lib/location';
import { Listing } from '../lib/types';

export default function Favorites() {
  const { t } = useI18n();
  const { origin } = useGeo();
  const lat = origin ? Number(origin.lat.toFixed(4)) : undefined;
  const lng = origin ? Number(origin.lng.toFixed(4)) : undefined;
  const { data, error, loading, setData } = useLoad(() => api<Listing[]>(`/favorites${qs({ lat, lng })}`), [lat, lng]);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t('fav.title')}</h1>
      <ErrorNote error={error} />
      {loading ? <Spinner /> : !data || data.length === 0 ? <EmptyState icon={<Heart className="h-7 w-7" />} text={t('fav.empty')} /> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {/* при снятии сердечка карточка исчезает из списка */}
          {data.map((l) => <ListingCard key={l.id} l={l} onChange={(nl) => setData(nl.isFavorite ? data.map((x) => (x.id === nl.id ? nl : x)) : data.filter((x) => x.id !== nl.id))} />)}
        </div>
      )}
    </div>
  );
}
