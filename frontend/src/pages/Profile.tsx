import { Loader2, LocateFixed, LogOut, Pencil, Plus } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ListingCard from '../components/ListingCard';
import { EmptyState, ErrorNote, Field, Spinner, useLoad } from '../components/ui';
import { useI18n } from '../i18n';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { CITIES, nearestCity } from '../lib/cities';
import { getPosition } from '../lib/geo';
import { useUploads } from '../lib/uploads';
import { Listing } from '../lib/types';

export default function Profile() {
  const { t, lang } = useI18n();
  const { user, updateProfile, logout } = useAuth();
  const { version } = useUploads();
  const mine = useLoad(() => api<Listing[]>('/listings/mine'), [version]);
  const [editing, setEditing] = useState(false);
  const [f, setF] = useState({ firstName: '', lastName: '', phone: '' });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => { if (user) setF({ firstName: user.firstName, lastName: user.lastName, phone: user.phone }); }, [user]);
  if (!user) return null;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(null); setSaved(false);
    try { await fn(); setSaved(true); setTimeout(() => setSaved(false), 2000); } catch (e) { setError(e); } finally { setBusy(false); }
  };
  const save = (e: FormEvent) => { e.preventDefault(); void run(async () => { await updateProfile(f); setEditing(false); }); };
  const gps = () => run(async () => { const p = await getPosition(); await updateProfile({ latitude: p.latitude, longitude: p.longitude, city: nearestCity(p.latitude, p.longitude).kk }); });
  const pickCity = (id: string) => { const c = CITIES.find((x) => x.id === id); if (c) void run(() => updateProfile({ city: c.kk, latitude: c.lat, longitude: c.lng })); };
  const cityId = CITIES.find((c) => c.kk === user.city)?.id ?? '';

  return (
    <div className="space-y-6">
      <section className="card flex flex-wrap items-center gap-4 p-5">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-ink text-xl font-extrabold text-lime">{user.firstName.charAt(0)}{user.lastName.charAt(0)}</div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-extrabold tracking-tight">{user.firstName} {user.lastName}</h1>
          <p className="truncate text-sm font-medium text-ink/60">{user.email} · {user.phone}</p>
          <p className="text-sm font-semibold text-olive">{user.city}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost !min-h-[44px]" onClick={() => setEditing((x) => !x)}><Pencil className="h-4 w-4" />{t('prof.edit')}</button>
          <button className="btn-ghost !min-h-[44px]" onClick={logout}><LogOut className="h-4 w-4" />{t('prof.logout')}</button>
        </div>
      </section>

      {editing && (
        <form onSubmit={save} className="card grid gap-4 p-5 sm:grid-cols-3">
          <Field label={t('auth.firstName')}><input className="input" value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} required /></Field>
          <Field label={t('auth.lastName')}><input className="input" value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} required /></Field>
          <Field label={t('auth.phone')}><input className="input" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required /></Field>
          <button className="btn-ink sm:col-span-3" disabled={busy}>{t('a.save')}</button>
        </form>
      )}

      <section className="card space-y-3 p-5">
        <h2 className="label !mb-0">{t('prof.location')}</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <button className="btn-ghost" disabled={busy} onClick={() => void gps()}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}{t('prof.updateLoc')}</button>
          <select className="input" value={cityId} onChange={(e) => pickCity(e.target.value)} aria-label={t('auth.city')}>
            <option value="" disabled>{t('auth.city')}</option>
            {CITIES.map((c) => <option key={c.id} value={c.id}>{lang === 'kk' ? c.kk : c.ru}</option>)}
          </select>
        </div>
        {saved && <p className="text-sm font-bold text-olive">{t('prof.saved')}</p>}
        <ErrorNote error={error} />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold tracking-tight">{t('prof.myListings')}</h2><Link to="/new" className="btn-ink !min-h-[44px]"><Plus className="h-4 w-4" />{t('nav.add')}</Link></div>
        {mine.loading && !mine.data ? <Spinner /> : !mine.data || mine.data.length === 0 ? <EmptyState icon={<Plus className="h-7 w-7" />} text={t('prof.noListings')} /> : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {mine.data.map((l) => <ListingCard key={l.id} l={l} />)}
          </div>
        )}
      </section>
    </div>
  );
}
