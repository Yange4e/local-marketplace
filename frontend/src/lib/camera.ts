import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

const fromUrl = async (url: string) => (await fetch(url)).blob();

function pickFiles(accept: string, multiple: boolean, capture?: 'environment'): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = accept; input.multiple = multiple;
    if (capture) input.setAttribute('capture', capture);
    input.onchange = () => resolve(Array.from(input.files ?? []));
    input.addEventListener('cancel', () => resolve([]));
    input.click();
  });
}

/** Доступна ли живая камера через MediaDevices (ПК-браузер). */
export const hasMediaDevices = () => !!navigator.mediaDevices?.getUserMedia;
/** На телефоне в браузере надёжнее системная камера через <input capture>. */
export const isTouchDevice = () => window.matchMedia?.('(pointer: coarse)').matches ?? false;
export const isNative = () => Capacitor.isNativePlatform();

/** Снимок с камеры. null — пользователь отказался. Для ПК-браузера используйте CameraModal. */
export async function takePhoto(): Promise<Blob | null> {
  if (Capacitor.isNativePlatform()) {
    try {
      const p = await Camera.getPhoto({ quality: 90, resultType: CameraResultType.Uri, source: CameraSource.Camera, correctOrientation: true });
      return p.webPath ? await fromUrl(p.webPath) : null;
    } catch { return null; } // отмена или нет разрешения
  }
  const files = await pickFiles('image/*', false, 'environment');
  return files[0] ?? null;
}

/** Выбор из галереи (несколько фото). */
export async function pickPhotos(limit: number): Promise<Blob[]> {
  if (Capacitor.isNativePlatform()) {
    try {
      const r = await Camera.pickImages({ quality: 90, limit });
      return await Promise.all(r.photos.map((p) => fromUrl(p.webPath)));
    } catch { return []; }
  }
  return (await pickFiles('image/*', true)).slice(0, limit);
}
