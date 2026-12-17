import { ImageOff, MessageCircle } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorNote, Spinner, useLoad } from '../components/ui';
import { useI18n } from '../i18n';
import { api, assetUrl, fallbackAsset } from '../lib/api';
import { timeAgo } from '../lib/format';
import { ConversationItem } from '../lib/types';

export default function Chats() {
  const { t, lang } = useI18n();
  const { data, error, loading, reload } = useLoad(() => api<ConversationItem[]>('/conversations'), []);
  useEffect(() => { const id = setInterval(reload, 5000); return () => clearInterval(id); }, [reload]); // автообновление
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t('chat.title')}</h1>
      <ErrorNote error={error} />
      {loading && !data ? <Spinner /> : !data || data.length === 0 ? <EmptyState icon={<MessageCircle className="h-7 w-7" />} text={t('chat.empty')} /> : (
        <ul className="space-y-2">
          {data.map((c) => (
            <li key={c.id}>
              <Link to={`/chats/${c.id}`} className="card flex items-center gap-3 p-3 transition hover:ring-ink/15">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-sky-soft">
                  {c.listing.image ? <img src={assetUrl(c.listing.image)} onError={(e) => fallbackAsset(e, c.listing.image!)} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-ink/30"><ImageOff className="h-5 w-5" /></div>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2"><span className="truncate font-bold">{c.other.name}</span><span className="shrink-0 text-xs text-ink/45">{timeAgo(c.lastMessage?.createdAt ?? c.updatedAt, lang)}</span></div>
                  <div className="truncate text-xs font-semibold text-olive">{c.listing.title}</div>
                  <div className={`truncate text-sm ${c.unread ? 'font-bold text-ink' : 'text-ink/60'}`}>{c.lastMessage ? `${c.lastMessage.mine ? `${t('chat.you')}: ` : ''}${c.lastMessage.text}` : t('chat.start')}</div>
                </div>
                {c.unread > 0 && <span className="grid h-6 min-w-[24px] place-items-center rounded-full bg-ink px-1.5 text-xs font-bold text-white">{c.unread}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
