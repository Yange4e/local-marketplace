import { AlertCircle, Loader2 } from 'lucide-react';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { errorText, useI18n } from '../i18n';

export const Spinner = () => <div className="flex justify-center p-10 text-olive"><Loader2 className="h-6 w-6 animate-spin" aria-label="loading" /></div>;

export function ErrorNote({ error }: { error: unknown }) {
  const { t } = useI18n();
  if (!error) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-2xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{typeof error === 'string' ? error : errorText(t, error)}</span>
    </div>
  );
}

export const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block"><span className="label">{label}</span>{children}</label>;

export const EmptyState = ({ icon, text }: { icon: ReactNode; text: string }) => (
  <div className="grid place-items-center gap-3 py-16 text-center text-ink/50"><div className="grid h-16 w-16 place-items-center rounded-full bg-sky-soft text-ink/60">{icon}</div><p className="text-base font-semibold">{text}</p></div>
);

export function useLoad<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    let alive = true;
    fnRef.current().then((d) => { if (alive) { setData(d); setError(null); } }).catch((e) => { if (alive) setError(e); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = useCallback(() => setTick((x) => x + 1), []);
  return { data, error, loading, reload, setData };
}
