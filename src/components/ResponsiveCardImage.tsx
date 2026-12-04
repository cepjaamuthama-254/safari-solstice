import { useState, type ImgHTMLAttributes, type SyntheticEvent } from 'react';
import { getOptimizedImageSrcSet, getOptimizedImageUrl, type ImageBucket } from '@/utils/optimizedImages';

type ResponsiveCardImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: string;
  bucket?: ImageBucket;
  sizes?: string;
};

export default function ResponsiveCardImage({
  src,
  alt,
  bucket,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  loading = 'lazy',
  decoding = 'async',
  onError,
  ...imageProps
}: ResponsiveCardImageProps) {
  const [useOriginal, setUseOriginal] = useState(false);
  const [useSingleSource, setUseSingleSource] = useState(false);
  const optimizedSrc = bucket && !useOriginal ? getOptimizedImageUrl(bucket, src) || src : src;
  const optimizedSrcSet = bucket && !useOriginal && !useSingleSource
    ? getOptimizedImageSrcSet(bucket, src)
    : null;

  const handleError = (event: SyntheticEvent<HTMLImageElement, Event>) => {
    const image = event.currentTarget;
    if (optimizedSrcSet && image.currentSrc.includes('/optimized/480/')) {
      setUseSingleSource(true);
      return;
    }
    if (!useOriginal && optimizedSrc !== src) {
      setUseOriginal(true);
      return;
    }
    onError?.(event);
  };

  return (
    <img
      {...imageProps}
      src={optimizedSrc}
      srcSet={optimizedSrcSet || undefined}
      sizes={optimizedSrcSet ? sizes : undefined}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={handleError}
    />
  );
}
