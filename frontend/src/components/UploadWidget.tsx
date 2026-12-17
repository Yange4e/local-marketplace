import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, ImageUp, RotateCw, X } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../i18n';
import { useUploads } from '../lib/uploads';

/** Индикатор фоновой загрузки фото в углу экрана. */
export default function UploadWidget() {
  const { t } = useI18n();
  const { items, retry, dismiss } = useUploads();
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;
  const done = items.filter((x) => x.status === 'done').length;
  const failed = items.filter((x) => x.status === 'error').length;
  const total = items.length;
  const overall = items.reduce((s, x) => s + (x.status === 'done' ? 1 : x.status === 'uploading' ? x.progress : 0), 0) / total;

  return (
    <div className="glass fixed bottom-[calc(96px+var(--safe-b))] right-3 z-40 w-[min(320px,calc(100vw-24px))] rounded-3xl p-3 md:bottom-5 md:right-5" role="status" aria-live="polite">
      <button className="flex w-full items-center gap-3 text-left" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${failed ? 'bg-red-100 text-red-700' : 'bg-sky-soft text-ink'}`}>
          {failed ? <AlertTriangle className="h-5 w-5" /> : <ImageUp className="h-5 w-5" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">{t('up.title')} · {done}/{total}</span>
          <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-ink/10"><span className="block h-full rounded-full bg-olive transition-all" style={{ width: `${Math.round(overall * 100)}%` }} /></span>
        </span>
        {open ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronUp className="h-4 w-4 shrink-0" />}
      </button>
      {open && (
        <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto">
          {items.map((x) => (
            <li key={x.id} className="flex items-center gap-3">
              <img src={x.preview} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold">{x.status === 'done' ? t('up.done') : x.status === 'error' ? t('up.error') : x.status === 'queued' ? t('up.queued') : `${Math.round(x.progress * 100)}%`}</div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-ink/10"><div className={`h-full rounded-full ${x.status === 'error' ? 'bg-red-500' : 'bg-olive'}`} style={{ width: `${Math.round((x.status === 'error' ? 1 : x.progress) * 100)}%` }} /></div>
              </div>
              {x.status === 'done' && <CheckCircle2 className="h-5 w-5 text-olive" />}
              {x.status === 'error' && (<>
                <button onClick={() => retry(x.id)} aria-label={t('a.retry')} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/70"><RotateCw className="h-4 w-4" /></button>
                <button onClick={() => dismiss(x.id)} aria-label={t('a.close')} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/70"><X className="h-4 w-4" /></button>
              </>)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
