import { Camera, Image as ImageIcon, Loader2, LocateFixed, MapPin, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CameraModal from '../components/CameraModal';
import { ErrorNote, Field, Spinner, useLoad } from '../components/ui';
import { useI18n } from '../i18n';
import { api, assetUrl } from '../lib/api';
import { useAuth } from '../lib/auth';
import { hasMediaDevices, isNative, isTouchDevice, pickPhotos, takePhoto } from '../lib/camera';
import { CITIES, nearestCity } from '../lib/cities';
import { getPosition } from '../lib/geo';
import { compressImage } from '../lib/image';
import { useGeo } from '../lib/location';
import { CATEGORIES, Category, CONDITIONS, Condition, Listing } from '../lib/types';
import { useUploads } from '../lib/uploads';

const MAX_PHOTOS = 10;
interface LocalPhoto { key: number; blob: Blob; preview: string }
interface Loc { lat: number; lng: number; city: string }
let seq = 1;

const CATEGORY_FIELDS: Record<Category, Array<[string, string, string?]>> = {
  electronics: [['deviceType', 'Тип устройства', 'Телефон, ноутбук, телевизор…'], ['brand', 'Марка'], ['model', 'Модель'], ['year', 'Год выпуска'], ['memory', 'Память'], ['ram', 'ОЗУ'], ['operatingSystem', 'Операционная система'], ['conditionDetails', 'Комплектация и состояние']],
  fashion: [['itemType', 'Тип одежды/обуви'], ['brand', 'Бренд'], ['size', 'Размер'], ['color', 'Цвет'], ['material', 'Материал'], ['gender', 'Для кого']],
  home: [['itemType', 'Тип товара'], ['brand', 'Марка'], ['dimensions', 'Размеры'], ['material', 'Материал'], ['color', 'Цвет']],
  auto: [['vehicleType', 'Тип транспорта'], ['brand', 'Марка'], ['model', 'Модель'], ['year', 'Год выпуска'], ['mileage', 'Пробег, км'], ['engine', 'Объём/тип двигателя'], ['transmission', 'Коробка передач']],
  kids: [['itemType', 'Тип товара'], ['age', 'Возраст ребёнка'], ['size', 'Размер'], ['brand', 'Марка'], ['material', 'Материал']],
  sport: [['itemType', 'Вид спорта/товара'], ['brand', 'Марка'], ['size', 'Размер'], ['material', 'Материал'], ['level', 'Уровень использования']],
  books: [['title', 'Название книги'], ['author', 'Автор'], ['year', 'Год издания'], ['language', 'Язык'], ['cover', 'Обложка/состояние']],
  other: [['itemType', 'Тип товара'], ['brand', 'Марка'], ['model', 'Модель'], ['year', 'Год выпуска'], ['dimensions', 'Размеры']],
};

export default function ListingForm({ mode }: { mode: 'new' | 'edit' }) {
  const { id = '' } = useParams();
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { origin, source } = useGeo();
  const { enqueue, version } = useUploads();
  const nav = useNavigate();

  const existing = useLoad(() => (mode === 'edit' ? api<Listing>(`/listings/${id}`) : Promise.resolve(null)), [mode, id, version]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<Category>('other');
  const [attributes, setAttributes] = useState<Record<string, string>>({});
  const [dealType, setDealType] = useState('SALE');
  const [condition, setCondition] = useState<Condition>('GOOD');
  const [loc, setLoc] = useState<Loc | null>(null);
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [working, setWorking] = useState(false);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const filled = useRef(false);

  // заполнение формы: редактирование — из объявления, новое — из текущей геопозиции
  useEffect(() => {
    if (filled.current) return;
    if (mode === 'edit') {
      const l = existing.data;
      if (!l) return;
      if (!l.isOwner) { nav(`/listing/${l.id}`, { replace: true }); return; }
      setTitle(l.title); setDescription(l.description); setPrice(String(l.priceKzt)); setCategory(l.category); setCondition(l.condition); setAttributes(Object.fromEntries(Object.entries(l.attributes ?? {}).map(([k, v]) => [k, String(v)]))); setDealType(l.dealType ?? 'SALE');
      if (l.latitude !== undefined && l.longitude !== undefined) setLoc({ lat: l.latitude, lng: l.longitude, city: l.city });
      filled.current = true;
    } else if (origin) {
      setLoc({ lat: origin.lat, lng: origin.lng, city: source === 'profile' && user ? user.city : nearestCity(origin.lat, origin.lng).kk });
      filled.current = true;
    }
  }, [mode, existing.data, origin, source, user, nav]);

  const kept = (existing.data?.images ?? []).filter((i) => !removed.includes(i.id));

  const addBlobs = async (blobs: Blob[]) => {
    const room = Math.max(0, MAX_PHOTOS - kept.length - photos.length);
    if (blobs.length === 0 || room === 0) { if (room === 0) setError(t('form.photoLimit', { n: MAX_PHOTOS })); return; }
    setWorking(true); setError(null);
    const out: LocalPhoto[] = [];
    for (const b of blobs.slice(0, room)) {
      try { const c = await compressImage(b); out.push({ key: seq++, blob: c, preview: URL.createObjectURL(c) }); } catch { setError('UNSUPPORTED_FILE_TYPE'); }
    }
    setPhotos((p) => [...p, ...out]);
    setWorking(false);
  };

  const camera = async () => {
    if (!isNative() && hasMediaDevices() && !isTouchDevice()) { setCameraOpen(true); return; }
    const b = await takePhoto();
    if (b) await addBlobs([b]);
  };
  const gallery = async () => { await addBlobs(await pickPhotos(MAX_PHOTOS)); };

  const useGps = async () => {
    setGpsBusy(true); setError(null);
    try { const p = await getPosition(); setLoc({ lat: p.latitude, lng: p.longitude, city: nearestCity(p.latitude, p.longitude).kk }); } catch (e) { setError(e); } finally { setGpsBusy(false); }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!loc) { setError(t('form.locationMissing')); return; }
    const priceKzt = Number(price.replace(/\s/g, ''));
    if (!Number.isInteger(priceKzt) || priceKzt < 0) { setError(t('err.VALIDATION')); return; }
    setBusy(true);
    try {
      const body = { title: title.trim(), description: description.trim(), priceKzt, category, condition, latitude: loc.lat, longitude: loc.lng, city: loc.city, attributes, dealType };
      let listingId = id;
      if (mode === 'new') listingId = (await api<Listing>('/listings', { method: 'POST', body })).id;
      else {
        await api(`/listings/${id}`, { method: 'PATCH', body });
        await Promise.all(removed.map((imgId) => api(`/listings/${id}/images/${imgId}`, { method: 'DELETE' })));
      }
      if (photos.length) enqueue(listingId, photos.map((p) => p.blob)); // фото уйдут в фоне
      nav(`/listing/${listingId}`);
    } catch (err) { setError(err); setBusy(false); }
  };

  if (mode === 'edit' && existing.loading && !existing.data) return <Spinner />;

  return (
    <form onSubmit={(e) => void submit(e)} className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{mode === 'new' ? t('form.newTitle') : t('form.editTitle')}</h1>

      <section className="card space-y-3 p-4">
        <div className="flex items-center justify-between"><span className="label !mb-0">{t('form.photos')} · {kept.length + photos.length}/{MAX_PHOTOS}</span>{working && <Loader2 className="h-4 w-4 animate-spin text-olive" />}</div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {kept.map((im) => (
            <div key={im.id} className="relative aspect-square overflow-hidden rounded-2xl bg-sky-soft">
              <img src={assetUrl(im.url)} alt="" className="h-full w-full object-cover" />
              <button type="button" aria-label={t('form.removePhoto')} onClick={() => setRemoved((r) => [...r, im.id])} className="glass absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full"><X className="h-4 w-4" /></button>
            </div>
          ))}
          {photos.map((p) => (
            <div key={p.key} className="relative aspect-square overflow-hidden rounded-2xl bg-sky-soft ring-2 ring-lime">
              <img src={p.preview} alt="" className="h-full w-full object-cover" />
              <button type="button" aria-label={t('form.removePhoto')} onClick={() => { URL.revokeObjectURL(p.preview); setPhotos((xs) => xs.filter((x) => x.key !== p.key)); }} className="glass absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full"><X className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={() => void camera()} disabled={working}><Camera className="h-5 w-5" />{t('form.camera')}</button>
          <button type="button" className="btn-ghost" onClick={() => void gallery()} disabled={working}><ImageIcon className="h-5 w-5" />{t('form.gallery')}</button>
        </div>
        <p className="text-xs font-medium text-ink/50">{t('form.photosHint')}</p>
      </section>

      <section className="card space-y-4 p-4">
        <Field label={t('form.title')}><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} minLength={3} maxLength={120} required /></Field>
        <Field label={t('form.description')}><textarea className="input min-h-[120px]" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={4000} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t('form.price')}><input className="input" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ''))} required /></Field>
          <Field label={t('form.condition')}>
            <select className="input" value={condition} onChange={(e) => setCondition(e.target.value as Condition)}>{CONDITIONS.map((c) => <option key={c} value={c}>{t(`cond.${c}`)}</option>)}</select>
          </Field>
        </div>
        <Field label={t('form.category')}>
          <select className="input" value={category} onChange={(e) => { setCategory(e.target.value as Category); setAttributes({}); }}>{CATEGORIES.map((c) => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}</select>
        </Field>
        <div className="grid grid-cols-2 gap-3">{CATEGORY_FIELDS[category].map(([key, label, hint]) => <Field key={key} label={label}><input className="input" placeholder={hint} value={attributes[key] ?? ''} onChange={(e) => setAttributes((a) => ({ ...a, [key]: e.target.value }))} /></Field>)}</div>
        <Field label="Условия сделки"><select className="input" value={dealType} onChange={(e) => setDealType(e.target.value)}><option value="SALE">Только продажа</option><option value="NEGOTIABLE">Торг уместен</option><option value="EXCHANGE">Только обмен</option><option value="SALE_OR_EXCHANGE">Продажа или обмен</option></select></Field>
      </section>

      <section className="card space-y-3 p-4">
        <span className="label !mb-0">{t('form.location')}</span>
        <div className="flex items-center gap-2 rounded-2xl bg-lime-soft px-4 py-3 text-sm font-bold text-forest">
          <MapPin className="h-4 w-4 shrink-0" />{loc ? `${loc.city} · ${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}` : t('form.locationMissing')}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" className="btn-ghost" disabled={gpsBusy} onClick={() => void useGps()}>{gpsBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}{t('form.useGps')}</button>
          <select className="input" value="" onChange={(e) => { const c = CITIES.find((x) => x.id === e.target.value); if (c) setLoc({ lat: c.lat, lng: c.lng, city: c.kk }); }} aria-label={t('form.pickCity')}>
            <option value="">{t('form.pickCity')}</option>
            {CITIES.map((c) => <option key={c.id} value={c.id}>{lang === 'kk' ? c.kk : c.ru}</option>)}
          </select>
        </div>
      </section>

      <ErrorNote error={error} />
      <button className="btn-ink w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{mode === 'new' ? t('a.publish') : t('a.save')}</button>
      {cameraOpen && <CameraModal onClose={() => setCameraOpen(false)} onCapture={(b) => { setCameraOpen(false); void addBlobs([b]); }} />}
    </form>
  );
}
