'use client';

import { useState, memo } from 'react';

import Image from 'next/image';
import { Headphones } from 'lucide-react';

import { cn } from '@/lib/utils';

interface ImageProps extends React.ComponentProps<typeof Image> {
  fallbackClassName?: string;
  fallbackSize?: number;
}

export const ImageWithFallback = memo(function ImageWithFallback({
  src,
  alt,
  className,
  fallbackClassName,
  fallbackSize = 24,
  ...props
}: ImageProps) {
  const [imageError, setImageError] = useState(false);

  if (!src || imageError) {
    return (
      <div className={cn( 'w-full h-full bg-muted flex items-center justify-center rounded-md', fallbackClassName)}>
        <svg width={fallbackSize} height={fallbackSize} viewBox="0 0 370 370" fill="none" className="text-muted-foregroundcn stroke-muted-foreground">
          <path d="M185.125 203.729V351.396" strokeWidth="36.9167" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M67.7301 302.666C44.4764 279.441 28.634 249.841 22.2073 217.61C15.7805 185.38 19.0583 151.967 31.6258 121.599C44.1933 91.232 65.4859 65.2747 92.8095 47.0115C120.133 28.7483 152.26 19 185.125 19C217.99 19 250.117 28.7483 277.441 47.0115C304.764 65.2747 326.057 91.232 338.624 121.599C351.192 151.967 354.47 185.38 348.043 217.61C341.616 249.841 325.774 279.441 302.52 302.666" strokeWidth="36.9167" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M250.468 250.614C263.351 237.697 272.118 221.252 275.66 203.356C279.203 185.459 277.361 166.914 270.369 150.064C263.377 133.213 251.548 118.813 236.375 108.682C221.203 98.5515 203.369 93.1445 185.125 93.1445C166.881 93.1445 149.047 98.5515 133.875 108.682C118.703 118.813 106.873 133.213 99.881 150.064C92.8889 166.914 91.0476 185.459 94.5897 203.356C98.1319 221.252 106.899 237.697 119.783 250.614" strokeWidth="36.9167" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  if (!props.fill && !props.width && !props.height) {
    props.width = 100;
    props.height = 100;
  }

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      className={className}
      onError={() => setImageError(true)}
    />
  );
});