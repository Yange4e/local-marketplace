/** Клиентское сжатие: уменьшаем до maxSide по длинной стороне и кодируем в WebP (JPEG — запасной вариант). */
export async function compressImage(file: Blob, maxSide = 1600, quality = 0.82): Promise<Blob> {
  let bitmap: ImageBitmap | HTMLImageElement;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    bitmap = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('IMAGE_DECODE')); };
      img.src = url;
    });
  }
  const w = 'naturalWidth' in bitmap ? bitmap.naturalWidth : bitmap.width;
  const h = 'naturalHeight' in bitmap ? bitmap.naturalHeight : bitmap.height;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CANVAS');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if ('close' in bitmap) bitmap.close();
  const toBlob = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
  const webp = await toBlob('image/webp');
  const out = webp && webp.type === 'image/webp' ? webp : await toBlob('image/jpeg');
  if (!out) throw new Error('ENCODE');
  // если сжатие не дало выигрыша и исходник уже в допустимом формате — оставляем оригинал
  return out.size < file.size || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ? out : file;
}
