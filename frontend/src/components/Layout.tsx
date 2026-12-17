import { Heart, Home, MapPin, MessageCircle, Plus, User as UserIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Lang, TKey, useI18n } from '../i18n';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import UploadWidget from './UploadWidget';

const LANGS: Array<[Lang, string]> = [['kk', 'ҚАЗ'], ['ru', 'РУС']];

export function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <div className="inline-flex rounded-full bg-ink/5 p-0.5" role="group" aria-label="Language">
      {LANGS.map(([l, label]) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
          className={`min-h-[36px] rounded-full px-3 text-xs font-bold transition ${lang === l ? 'bg-white text-ink shadow-sm' : 'text-ink/60 hover:text-ink'}`}>{label}</button>
      ))}
    </div>
  );
}

export function Logo() {
  const { t } = useI18n();
  return (
    <NavLink to="/" className="flex items-center gap-2.5" aria-label={t('app.name')}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-lime"><MapPin className="h-5 w-5" /></span>
      <span className="text-[17px] font-extrabold tracking-tight">{t('app.name')}</span>
    </NavLink>
  );
}

const ITEMS: Array<{ to: string; label: TKey; icon: typeof Home; badge?: boolean }> = [
  { to: '/', label: 'nav.home', icon: Home },
  { to: '/favorites', label: 'nav.favorites', icon: Heart },
  { to: '/chats', label: 'nav.chats', icon: MessageCircle, badge: true },
  { to: '/profile', label: 'nav.profile', icon: UserIcon },
];

export default function Layout() {
  const { user } = useAuth();
  const { t } = useI18n();
  const nav = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) { setUnread(0); return; }
    let alive = true;
    const load = () => api<{ count: number }>('/conversations/unread-count').then((r) => { if (alive) setUnread(r.count); }).catch(() => undefined);
    void load();
    const id = setInterval(load, 8000);
    return () => { alive = false; clearInterval(id); };
  }, [user]);

  const badge = (n: number) => n > 0 && <span className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-white">{n > 9 ? '9+' : n}</span>;
  const add = () => nav(user ? '/new' : '/login');

  return (
    <div className="min-h-full">
      <header className="safe-top sticky top-0 z-30 px-3 pt-2">
        <div className="glass mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full pl-4 pr-2">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {ITEMS.map((it) => (
              <NavLink key={it.to} to={it.to} end={it.to === '/'} className={({ isActive }) => `relative flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${isActive ? 'bg-ink text-white' : 'text-ink/70 hover:bg-white/70'}`}>
                <it.icon className="h-4 w-4" />{t(it.label)}{it.badge && badge(unread)}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <button onClick={add} className="btn-ink hidden !min-h-[40px] !px-4 md:inline-flex"><Plus className="h-4 w-4" />{t('nav.add')}</button>
            {!user && <NavLink to="/login" className="glass-btn !min-h-[40px]">{t('nav.login')}</NavLink>}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-36 pt-5 md:px-6 md:pb-12 md:pt-8"><Outlet /></main>

      <nav className="glass fixed inset-x-3 bottom-[calc(12px+var(--safe-b))] z-40 mx-auto flex h-[68px] max-w-md items-center justify-around rounded-[30px] px-2 md:hidden" aria-label="Main">
        {ITEMS.slice(0, 2).map((it) => <MobileLink key={it.to} {...it} label={t(it.label)} />)}
        <button onClick={add} aria-label={t('nav.add')} className="grid h-14 w-14 -translate-y-1 place-items-center rounded-full bg-ink text-white shadow-lg shadow-ink/25 transition active:scale-95"><Plus className="h-7 w-7" /></button>
        {ITEMS.slice(2).map((it) => <MobileLink key={it.to} {...it} label={t(it.label)} count={it.badge ? unread : 0} badgeEl={badge} />)}
      </nav>
      <UploadWidget />
    </div>
  );
}

function MobileLink({ to, icon: Icon, label, count = 0, badgeEl }: { to: string; icon: typeof Home; label: string; count?: number; badgeEl?: (n: number) => React.ReactNode }) {
  return (
    <NavLink to={to} end={to === '/'} className={({ isActive }) => `flex min-h-[52px] w-16 flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-bold transition ${isActive ? 'text-ink' : 'text-ink/45'}`}>
      {({ isActive }) => (<>
        <span className={`relative grid h-8 w-12 place-items-center rounded-full transition ${isActive ? 'bg-white shadow-sm' : ''}`}><Icon className="h-[22px] w-[22px]" />{badgeEl?.(count)}</span>
        <span className="truncate">{label}</span>
      </>)}
    </NavLink>
  );
}
