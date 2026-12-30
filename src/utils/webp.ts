/**
 * Converts any uploaded image File (JPG/PNG/GIF/BMP) into a lightweight WebP data URL
 * directly in the browser using HTML5 Canvas. Keeps dimensions crisp & file size tiny.
 */
export async function convertImageFileToWebP(
  file: File,
  maxWidth = 1400,
  quality = 0.82
): Promise<{ dataUrl: string; originalKB: number; webpKB: number }> {
  const originalKB = Math.max(1, Math.round(file.size / 1024));

  const imgUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load image'));
    el.src = imgUrl;
  });

  let targetW = img.naturalWidth;
  let targetH = img.naturalHeight;
  if (targetW > maxWidth) {
    const ratio = maxWidth / targetW;
    targetW = maxWidth;
    targetH = Math.round(targetH * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.clearRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // WebP preserves PNG alpha transparency while slashing file size dramatically
  const dataUrl = canvas.toDataURL('image/webp', quality);
  const webpKB = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
  return { dataUrl, originalKB, webpKB };
}
