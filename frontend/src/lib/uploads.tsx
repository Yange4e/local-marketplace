import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { uploadImage } from './api';

export type UploadStatus = 'queued' | 'uploading' | 'done' | 'error';
export interface UploadItem { id: number; listingId: string; blob: Blob; preview: string; status: UploadStatus; progress: number; error?: unknown }

interface Ctx {
  items: UploadItem[]; version: number; active: boolean;
  enqueue: (listingId: string, blobs: Blob[]) => void;
  retry: (id: number) => void;
  dismiss: (id: number) => void;
}
const UploadCtx = createContext<Ctx | null>(null);
let seq = 1;

/**
 * Фоновая очередь загрузки: фото уходят на сервер по одному, пока пользователь
 * листает приложение или правит текст объявления. `version` растёт после каждой
 * успешной загрузки — страницы по нему перечитывают данные.
 */
export function UploadProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [version, setVersion] = useState(0);
  const running = useRef(false);
  const itemsRef = useRef<UploadItem[]>([]);
  itemsRef.current = items;

  const patch = useCallback((id: number, p: Partial<UploadItem>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x))), []);

  const pump = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    try {
      for (;;) {
        const next = itemsRef.current.find((x) => x.status === 'queued');
        if (!next) break;
        patch(next.id, { status: 'uploading', progress: 0, error: undefined });
        itemsRef.current = itemsRef.current.map((x) => (x.id === next.id ? { ...x, status: 'uploading' } : x));
        try {
          await uploadImage(next.listingId, next.blob, (r) => patch(next.id, { progress: r }));
          patch(next.id, { status: 'done', progress: 1 });
          itemsRef.current = itemsRef.current.map((x) => (x.id === next.id ? { ...x, status: 'done' } : x));
          setVersion((v) => v + 1);
          setTimeout(() => setItems((xs) => { const gone = xs.find((x) => x.id === next.id); if (gone) URL.revokeObjectURL(gone.preview); return xs.filter((x) => x.id !== next.id); }), 2500);
        } catch (e) {
          patch(next.id, { status: 'error', error: e });
          itemsRef.current = itemsRef.current.map((x) => (x.id === next.id ? { ...x, status: 'error' } : x));
        }
      }
    } finally { running.current = false; }
  }, [patch]);

  const enqueue = useCallback((listingId: string, blobs: Blob[]) => {
    const add = blobs.map<UploadItem>((blob) => ({ id: seq++, listingId, blob, preview: URL.createObjectURL(blob), status: 'queued', progress: 0 }));
    itemsRef.current = [...itemsRef.current, ...add];
    setItems(itemsRef.current);
    void pump();
  }, [pump]);

  const retry = useCallback((id: number) => {
    itemsRef.current = itemsRef.current.map((x) => (x.id === id ? { ...x, status: 'queued', progress: 0, error: undefined } : x));
    setItems(itemsRef.current);
    void pump();
  }, [pump]);

  const dismiss = useCallback((id: number) => {
    const gone = itemsRef.current.find((x) => x.id === id);
    if (gone) URL.revokeObjectURL(gone.preview);
    itemsRef.current = itemsRef.current.filter((x) => x.id !== id);
    setItems(itemsRef.current);
  }, []);

  const active = items.some((x) => x.status === 'queued' || x.status === 'uploading');
  useEffect(() => {
    if (!active) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);

  const value = useMemo(() => ({ items, version, active, enqueue, retry, dismiss }), [items, version, active, enqueue, retry, dismiss]);
  return <UploadCtx.Provider value={value}>{children}</UploadCtx.Provider>;
}

export function useUploads(): Ctx {
  const c = useContext(UploadCtx);
  if (!c) throw new Error('UploadProvider missing');
  return c;
}
