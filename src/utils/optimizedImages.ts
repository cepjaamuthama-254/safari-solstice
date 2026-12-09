import { supabase } from '@/integrations/supabase/client';

export type ImageBucket = 'website-images' | 'tour-images';

function resizeToWebp(source: Blob, maxWidth: number, maxHeight: number, quality = 0.78): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(source);
    const image = new Image();

    image.onload = () => {
      const scale = Math.min(1, maxWidth / image.naturalWidth, maxHeight / image.naturalHeight);
      const width = Math.max(1, Math.round(image.naturalWidth * scale));
      const height = Math.max(1, Math.round(image.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');

      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Your browser could not prepare this image.'));
        return;
      }

      context.drawImage(image, 0, 0, width, height);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(objectUrl);
        if (!blob || blob.type !== 'image/webp') {
          reject(new Error('Your browser could not encode this image as WebP.'));
          return;
        }
        resolve(blob);
      }, 'image/webp', quality);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('This image could not be decoded for optimization.'));
    };

    image.src = objectUrl;
  });
}

function getOriginalStoragePath(bucket: ImageBucket, originalUrl: string): string | null {
  try {
    const url = new URL(originalUrl);
    const marker = `/storage/v1/object/public/${bucket}/`;
    const markerIndex = url.pathname.indexOf(marker);
    if (markerIndex === -1) return null;
    return decodeURIComponent(url.pathname.slice(markerIndex + marker.length));
  } catch {
    return null;
  }
}

async function uploadVariant(
  bucket: ImageBucket,
  path: string,
  source: Blob,
  maxWidth: number,
  maxHeight: number,
): Promise<string> {
  const optimizedBlob = await resizeToWebp(source, maxWidth, maxHeight);
  const { error } = await supabase.storage.from(bucket).upload(path, optimizedBlob, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: true,
  });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

export async function uploadOptimizedImage(
  bucket: ImageBucket,
  originalPath: string,
  source: Blob,
  maxWidth = 1440,
  maxHeight = 1080,
): Promise<string> {
  const variantWidths = [480, 960, maxWidth].filter((width, index, widths) => width <= maxWidth && widths.indexOf(width) === index);
  let largeUrl = '';

  for (const width of variantWidths) {
    const height = Math.max(1, Math.round(maxHeight * (width / maxWidth)));
    const path = width === maxWidth
      ? `optimized/${originalPath}.webp`
      : `optimized/${width}/${originalPath}.webp`;
    const url = await uploadVariant(bucket, path, source, width, height);
    if (width === maxWidth) largeUrl = url;
  }

  return largeUrl;
}

export function getOptimizedImageUrl(
  bucket: ImageBucket,
  originalUrl: string | null | undefined,
): string | null {
  if (!originalUrl) return null;
  const originalPath = getOriginalStoragePath(bucket, originalUrl);
  if (!originalPath) return originalUrl;
  return supabase.storage.from(bucket).getPublicUrl(`optimized/${originalPath}.webp`).data.publicUrl;
}

export function getOptimizedImageSrcSet(
  bucket: ImageBucket,
  originalUrl: string | null | undefined,
): string | null {
  if (!originalUrl) return null;
  const originalPath = getOriginalStoragePath(bucket, originalUrl);
  if (!originalPath) return null;
  const smallUrl = supabase.storage.from(bucket).getPublicUrl(`optimized/480/${originalPath}.webp`).data.publicUrl;
  const mediumUrl = supabase.storage.from(bucket).getPublicUrl(`optimized/960/${originalPath}.webp`).data.publicUrl;
  const largeUrl = supabase.storage.from(bucket).getPublicUrl(`optimized/${originalPath}.webp`).data.publicUrl;
  return `${smallUrl} 480w, ${mediumUrl} 960w, ${largeUrl} 1440w`;
}

export async function createOptimizedVariantFromUrl(
  bucket: ImageBucket,
  originalUrl: string,
  maxWidth = 1440,
  maxHeight = 1080,
): Promise<void> {
  const originalPath = getOriginalStoragePath(bucket, originalUrl);
  if (!originalPath) throw new Error('This image is not stored in the expected Supabase bucket.');

  const response = await fetch(originalUrl, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Could not download original image (${response.status}).`);
  const blob = await response.blob();
  await uploadOptimizedImage(bucket, originalPath, blob, maxWidth, maxHeight);
}
