import { Loader2, LocateFixed } from 'lucide-react';
import { FormEvent, ReactNode, useState } from 'react';
import { Link, Navigate, useLocation as useRouterLocation, useNavigate } from 'react-router-dom';
import { LangSwitch, Logo } from '../components/Layout';
import { ErrorNote, Field } from '../components/ui';
import { useI18n } from '../i18n';
import { useAuth } from '../lib/auth';
import { CITIES, nearestCity } from '../lib/cities';
import { getPosition } from '../lib/geo';

function Shell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="safe-top grid min-h-screen place-items-center px-4 py-8">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between px-1"><Logo /><LangSwitch /></div>
        <div className="glass rounded-[32px] p-6 md:p-8">
          <h1 className="mb-5 text-2xl font-extrabold tracking-tight">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}

const useNext = () => (useRouterLocation().state as { from?: string } | null)?.from ?? '/';

export function Login() {
  const { t } = useI18n();
  const { user, login } = useAuth();
  const next = useNext();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  if (user) return <Navigate to={next} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await login(email.trim(), password); nav(next, { replace: true }); } catch (err) { setError(err); setBusy(false); }
  };
  return (
    <Shell title={t('auth.login')}>
      <form onSubmit={(e) => void submit(e)} className="space-y-4">
        <Field label={t('auth.email')}><input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
        <Field label={t('auth.password')}><input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
        <ErrorNote error={error} />
        <button className="btn-ink w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('auth.login')}</button>
      </form>
      <p className="mt-5 text-center text-sm font-medium text-ink/60">{t('auth.noAccount')} <Link to="/register" state={{ from: next }} className="font-bold text-ink underline">{t('auth.register')}</Link></p>
    </Shell>
  );
}

export function Register() {
  const { t, lang } = useI18n();
  const { user, register } = useAuth();
  const next = useNext();
  const nav = useNavigate();
  const [f, setF] = useState({ firstName: '', lastName: '', phone: '', email: '', password: '', cityId: 'kyzylorda' });
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null); // точные координаты (если нажали GPS)
  const [gpsBusy, setGpsBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  if (user) return <Navigate to={next} replace />;

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF({ ...f, [k]: e.target.value }); if (k === 'cityId') setCoords(null); };
  const gps = async () => {
    setGpsBusy(true); setError(null);
    try { const p = await getPosition(); setCoords({ lat: p.latitude, lng: p.longitude }); setF((x) => ({ ...x, cityId: nearestCity(p.latitude, p.longitude).id })); } catch (e) { setError(e); } finally { setGpsBusy(false); }
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError(null);
    const city = CITIES.find((c) => c.id === f.cityId) ?? CITIES[0];
    try {
      await register({ firstName: f.firstName.trim(), lastName: f.lastName.trim(), phone: f.phone.trim(), email: f.email.trim(), password: f.password, city: city.kk, latitude: coords?.lat ?? city.lat, longitude: coords?.lng ?? city.lng });
      nav(next, { replace: true });
    } catch (err) { setError(err); setBusy(false); }
  };

  return (
    <Shell title={t('auth.register')}>
      <form onSubmit={(e) => void submit(e)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('auth.firstName')}><input className="input" autoComplete="given-name" value={f.firstName} onChange={set('firstName')} required /></Field>
          <Field label={t('auth.lastName')}><input className="input" autoComplete="family-name" value={f.lastName} onChange={set('lastName')} required /></Field>
        </div>
        <Field label={t('auth.phone')}><input className="input" type="tel" autoComplete="tel" placeholder="+7 7__ ___ __ __" value={f.phone} onChange={set('phone')} required /></Field>
        <Field label={t('auth.email')}><input className="input" type="email" autoComplete="username" value={f.email} onChange={set('email')} required /></Field>
        <Field label={`${t('auth.password')} · ${t('auth.passwordHint')}`}><input className="input" type="password" autoComplete="new-password" minLength={8} value={f.password} onChange={set('password')} required /></Field>
        <Field label={t('auth.city')}>
          <div className="flex gap-2">
            <select className="input" value={f.cityId} onChange={set('cityId')}>{CITIES.map((c) => <option key={c.id} value={c.id}>{lang === 'kk' ? c.kk : c.ru}</option>)}</select>
            <button type="button" className="glass-btn !min-h-[48px] !w-12 shrink-0 !px-0" onClick={() => void gps()} aria-label={t('form.useGps')} title={t('form.useGps')}>{gpsBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <LocateFixed className={`h-5 w-5 ${coords ? 'text-olive' : ''}`} />}</button>
          </div>
        </Field>
        <ErrorNote error={error} />
        <button className="btn-ink w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('auth.register')}</button>
      </form>
      <p className="mt-5 text-center text-sm font-medium text-ink/60">{t('auth.haveAccount')} <Link to="/login" state={{ from: next }} className="font-bold text-ink underline">{t('auth.login')}</Link></p>
    </Shell>
  );
}
