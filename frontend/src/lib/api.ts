const BASE = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/$/, '') || '/api';
const ORIGIN = BASE.startsWith('http') ? new URL(BASE).origin : '';
const KEY = 'lm_token';

let token: string | null = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
let onUnauthorized: (() => void) | null = null;

export const getToken = () => token;
export function setToken(t: string | null) {
  token = t;
  try { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } catch { /* ignore */ }
}
export const setUnauthorizedHandler = (fn: (() => void) | null) => { onUnauthorized = fn; };

/** Абсолютный адрес файла из /uploads (в APK бэкенд на другом хосте). */
export const assetUrl = (path: string) => (path.startsWith('http') ? path : Capacitor.isNativePlatform() && path.startsWith('/uploads/') ? path : `${ORIGIN}${path}`);
export function fallbackAsset(event: React.SyntheticEvent<HTMLImageElement>, path: string) {
  const image = event.currentTarget;
  if (image.dataset.fallback) return;
  image.dataset.fallback = 'true';
  image.src = path.startsWith('http') ? path : `${ORIGIN}${path}`;
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, public details?: Record<string, unknown>) { super(code); }
}

export async function api<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: opts.method ?? 'GET',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch { throw new ApiError(0, 'NETWORK'); }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const code = (data?.error as string) || 'GENERIC';
    if (res.status === 401 && code === 'UNAUTHORIZED') onUnauthorized?.();
    throw new ApiError(res.status, code, data?.details);
  }
  return data as T;
}

export const qs = (o: Record<string, string | number | undefined | null>) => {
  const p = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') p.set(k, String(v)); });
  const s = p.toString();
  return s ? `?${s}` : '';
};

/** Загрузка одного фото с прогрессом (XHR — fetch не отдаёт upload-progress). */
export function uploadImage(listingId: string, blob: Blob, onProgress: (ratio: number) => void): Promise<{ id: string; url: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${BASE}/listings/${listingId}/images`);
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    xhr.onerror = () => reject(new ApiError(0, 'NETWORK'));
    xhr.ontimeout = () => reject(new ApiError(0, 'NETWORK'));
    xhr.timeout = 120000;
    xhr.onload = () => {
      let data: { error?: string; details?: Record<string, unknown>; id?: string; url?: string } | null = null;
      try { data = JSON.parse(xhr.responseText); } catch { /* ignore */ }
      if (xhr.status >= 200 && xhr.status < 300 && data?.id && data.url) resolve({ id: data.id, url: data.url });
      else {
        if (xhr.status === 401) onUnauthorized?.();
        reject(new ApiError(xhr.status, data?.error ?? 'GENERIC', data?.details));
      }
    };
    const fd = new FormData();
    fd.append('image', blob, `photo-${Date.now()}.${blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg'}`);
    xhr.send(fd);
  });
}
import { Capacitor } from '@capacitor/core';

