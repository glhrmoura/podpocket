'use client';

import { useState, memo } from 'react';
import Image, { type ImageLoaderProps } from 'next/image';

import { cn } from '@/lib/utils';
import { isPodcastImagePath, podcastImageLoader } from '@/utils/podcast-image';
import { episodeImageLoader, isEpisodeImagePath } from '@/utils/episode-image';

interface ImageWithFallbackProps {
  src?: string | null;
  fallbackSrc?: string | null;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  fallbackSize?: number;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  quality?: number;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
  optimized?: boolean;
}

function imageLoader({ src }: ImageLoaderProps) {
  return src;
}

function selfHostedLoader(src: string) {
  if (isPodcastImagePath(src)) return podcastImageLoader;
  if (isEpisodeImagePath(src)) return episodeImageLoader;
  return null;
}

export const ImageWithFallback = memo(function ImageWithFallback({
  src: primarySrc,
  fallbackSrc,
  alt,
  className,
  fallbackClassName,
  fallbackSize = 24,
  fill,
  width,
  height,
  sizes,
  quality,
  loading = 'lazy',
  priority = false,
  optimized = false,
}: ImageWithFallbackProps) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const src = [primarySrc, fallbackSrc].find(
    (candidate): candidate is string =>
      Boolean(candidate) && !failedSources.includes(candidate as string)
  );
  const hasSrc = Boolean(src);
  const handleError = () => {
    if (src) setFailedSources((current) => [...current, src]);
  };

  if (!hasSrc) {
    return (
      <div
        className={cn(
          'w-full h-full bg-muted flex items-center justify-center rounded-xl',
          fill && 'absolute inset-0',
          fallbackClassName
        )}
      >
        <svg
          width={fallbackSize}
          height={fallbackSize}
          viewBox="0 0 370 370"
          fill="none"
          className="stroke-muted-foreground"
        >
          <path
            d="M185.125 203.729V351.396"
            strokeWidth="36.9167"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M67.7301 302.666C44.4764 279.441 28.634 249.841 22.2073 217.61C15.7805 185.38 19.0583 151.967 31.6258 121.599C44.1933 91.232 65.4859 65.2747 92.8095 47.0115C120.133 28.7483 152.26 19 185.125 19C217.99 19 250.117 28.7483 277.441 47.0115C304.764 65.2747 326.057 91.232 338.624 121.599C351.192 151.967 354.47 185.38 348.043 217.61C341.616 249.841 325.774 279.441 302.52 302.666"
            strokeWidth="36.9167"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M250.468 250.614C263.351 237.697 272.118 221.252 275.66 203.356C279.203 185.459 277.361 166.914 270.369 150.064C263.377 133.213 251.548 118.813 236.375 108.682C221.203 98.5515 203.369 93.1445 185.125 93.1445C166.881 93.1445 149.047 98.5515 133.875 108.682C118.703 118.813 106.873 133.213 99.881 150.064C92.8889 166.914 91.0476 185.459 94.5897 203.356C98.1319 221.252 106.899 237.697 119.783 250.614"
            strokeWidth="36.9167"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  const selfHostedImageLoader = selfHostedLoader(src as string);
  const selfHosted = Boolean(selfHostedImageLoader);

  if (fill) {
    return (
      <Image
        loader={
          selfHostedImageLoader ?? (optimized ? undefined : imageLoader)
        }
        src={src as string}
        alt={alt}
        fill
        sizes={sizes || '100vw'}
        quality={quality}
        priority={priority}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? undefined : loading}
        unoptimized={!optimized && !selfHosted}
        className={className}
        onError={handleError}
      />
    );
  }

  return (
    <Image
      loader={selfHostedImageLoader ?? imageLoader}
      src={src as string}
      alt={alt}
      width={width || 100}
      height={height || 100}
      sizes={sizes}
      quality={quality}
      priority={priority}
      fetchPriority={priority ? 'high' : undefined}
      loading={priority ? undefined : loading}
      unoptimized={!selfHosted}
      className={className}
      onError={handleError}
    />
  );
});
