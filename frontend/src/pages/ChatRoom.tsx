import { ArrowLeft, Check, CheckCheck, ImageOff, Send, Tags } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ErrorNote, Spinner } from '../components/ui';
import { useI18n } from '../i18n';
import { api, assetUrl, fallbackAsset } from '../lib/api';
import { clock, formatPrice } from '../lib/format';
import { ChatMessage, ChatView } from '../lib/types';

export default function ChatRoom() {
  const { id = '' } = useParams();
  const { t } = useI18n();
  const [view, setView] = useState<ChatView | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const lastCount = useRef(0);

  const load = useCallback(async () => {
    try { setView(await api<ChatView>(`/conversations/${id}/messages`)); setError(null); } catch (e) { setError(e); }
  }, [id]);

  // polling: каждые 3 секунды; запрос также отмечает входящие сообщения прочитанными
  useEffect(() => { void load(); const tm = setInterval(() => void load(), 3000); return () => clearInterval(tm); }, [load]);

  useEffect(() => {
    const n = view?.messages.length ?? 0;
    if (n !== lastCount.current) { lastCount.current = n; end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }
  }, [view]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const m = await api<ChatMessage>(`/conversations/${id}/messages`, { method: 'POST', body: { text: body } });
      setText('');
      setView((v) => (v ? { ...v, messages: [...v.messages, m] } : v));
    } catch (err) { setError(err); } finally { setSending(false); }
  };

  if (error && !view) return <ErrorNote error={error} />;
  if (!view) return <Spinner />;
  const c = view.conversation;
  const lastMineIdx = view.messages.map((m) => m.mine).lastIndexOf(true);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-3 md:h-[calc(100vh-150px)]">
      <div className="glass flex items-center gap-3 rounded-[26px] p-2.5">
        <Link to="/chats" aria-label={t('nav.chats')} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/70"><ArrowLeft className="h-5 w-5" /></Link>
        <Link to={`/listing/${c.listing.id}`} className="flex min-w-0 flex-1 items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-sky-soft">{c.listing.image ? <img src={assetUrl(c.listing.image)} onError={(e) => fallbackAsset(e, c.listing.image!)} alt="" className="h-full w-full object-cover" /> : <ImageOff className="m-3 h-5 w-5 text-ink/30" />}</div>
          <div className="min-w-0"><div className="truncate text-sm font-extrabold">{c.other.name}</div><div className="truncate text-xs font-semibold text-ink/60">{c.listing.title} · {formatPrice(c.listing.priceKzt)}</div></div>
        </Link>
      </div>

      <div className="card min-h-[320px] flex-1 space-y-2 overflow-y-auto p-3">
        {view.messages.length === 0 && <p className="py-10 text-center text-sm font-semibold text-ink/45">{t('chat.start')}</p>}
        {view.messages.map((m, i) => (
          <div key={m.id} className={`flex ${m.mine ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-[20px] px-3.5 py-2 text-[15px] leading-snug ${m.mine ? 'rounded-br-md bg-ink text-white' : 'rounded-bl-md bg-sky-soft text-ink'}`}>
              <div className="whitespace-pre-wrap break-words">{m.text}</div>
              <div className={`mt-0.5 flex items-center justify-end gap-1 text-[10px] ${m.mine ? 'text-white/60' : 'text-ink/45'}`}>
                {clock(m.createdAt)}{m.mine && (m.read ? <CheckCheck className="h-3 w-3 text-lime" /> : <Check className="h-3 w-3" />)}
                {m.mine && m.read && i === lastMineIdx && <span className="text-lime">{t('chat.read')}</span>}
              </div>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>

      <ErrorNote error={error} />
      <button type="button" className="glass-btn self-start" onClick={() => { const offer = window.prompt('Предложить цену (₸)'); if (offer && /^\d+$/.test(offer)) setText(`Предлагаю ${Number(offer).toLocaleString('ru-RU')} ₸ за товар`); }}><Tags className="h-4 w-4" />Саудаласу / Предложить цену</button>
      <form onSubmit={(e) => void send(e)} className="glass sticky bottom-[calc(92px+var(--safe-b))] flex items-center gap-2 rounded-full p-1.5 md:static">
        <input className="min-h-[44px] flex-1 rounded-full bg-transparent px-4 text-base placeholder:text-ink/40 focus:outline-none" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('chat.placeholder')} maxLength={2000} aria-label={t('chat.placeholder')} />
        <button className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white transition active:scale-95 disabled:opacity-40" disabled={!text.trim() || sending} aria-label={t('a.send')}><Send className="h-5 w-5" /></button>
      </form>
    </div>
  );
}
