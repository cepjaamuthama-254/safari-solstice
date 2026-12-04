import { supabase } from '@/integrations/supabase/client';

export type ImageBucket = 'website-images' | 'tour-images';

function resizeToWebp(source: Blob, maxWidth: number, maxHeight: number, quality = 0.8): Promise<Blob> {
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
        if (!blob) {
          reject(new Error('The browser could not encode this image.'));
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

export async function uploadOptimizedImage(
  bucket: ImageBucket,
  originalPath: string,
  source: Blob,
  maxWidth = 960,
  maxHeight = 720,
): Promise<string> {
  const optimizedBlob = await resizeToWebp(source, maxWidth, maxHeight);
  const optimizedPath = `optimized/${originalPath}.webp`;
  const { error } = await supabase.storage.from(bucket).upload(optimizedPath, optimizedBlob, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: true,
  });

  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(optimizedPath).data.publicUrl;
}

export function getOptimizedImageUrl(
  bucket: ImageBucket,
  originalUrl: string | null | undefined,
): string | null {
  if (!originalUrl) return null;

  try {
    const url = new URL(originalUrl);
    const marker = `/storage/v1/object/public/${bucket}/`;
    const markerIndex = url.pathname.indexOf(marker);
    if (markerIndex === -1) return originalUrl;

    const originalPath = decodeURIComponent(url.pathname.slice(markerIndex + marker.length));
    const optimizedPath = `optimized/${originalPath}.webp`;
    return supabase.storage.from(bucket).getPublicUrl(optimizedPath).data.publicUrl;
  } catch {
    return originalUrl;
  }
}

export async function createOptimizedVariantFromUrl(
  bucket: ImageBucket,
  originalUrl: string,
  maxWidth = 960,
  maxHeight = 720,
): Promise<void> {
  const optimizedUrl = getOptimizedImageUrl(bucket, originalUrl);
  if (!optimizedUrl || optimizedUrl === originalUrl) throw new Error('This image is not stored in the expected Supabase bucket.');

  const response = await fetch(originalUrl, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Could not download original image (${response.status}).`);
  const blob = await response.blob();

  const url = new URL(originalUrl);
  const marker = `/storage/v1/object/public/${bucket}/`;
  const markerIndex = url.pathname.indexOf(marker);
  const originalPath = decodeURIComponent(url.pathname.slice(markerIndex + marker.length));
  await uploadOptimizedImage(bucket, originalPath, blob, maxWidth, maxHeight);
}
