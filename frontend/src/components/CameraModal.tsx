import { Camera, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';

/** Живая камера через MediaDevices (для браузера на ПК). */
export default function CameraModal({ onCapture, onClose }: { onCapture: (blob: Blob) => void; onClose: () => void }) {
  const { t } = useI18n();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 } }, audio: false })
      .then((s) => { if (!alive) { s.getTracks().forEach((x) => x.stop()); return; } stream.current = s; if (video.current) video.current.srcObject = s; })
      .catch(() => setError(true));
    return () => { alive = false; stream.current?.getTracks().forEach((x) => x.stop()); };
  }, []);

  const shoot = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d')?.drawImage(v, 0, 0);
    c.toBlob((b) => { if (b) onCapture(b); }, 'image/jpeg', 0.92);
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="glass w-full max-w-lg overflow-hidden rounded-[28px] p-3">
        <div className="mb-2 flex items-center justify-between px-2"><span className="text-sm font-bold">{t('form.camera')}</span>
          <button type="button" onClick={onClose} aria-label={t('a.close')} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/70"><X className="h-5 w-5" /></button></div>
        {error ? <p className="p-8 text-center text-sm text-red-700">{t('form.cameraError')}</p> : <video ref={video} autoPlay playsInline muted onLoadedMetadata={() => setReady(true)} className="aspect-[4/3] w-full rounded-2xl bg-ink object-cover" />}
        {!error && <button type="button" onClick={shoot} disabled={!ready} className="btn-ink mt-3 w-full"><Camera className="h-5 w-5" />{t('form.cameraTake')}</button>}
      </div>
    </div>
  );
}
